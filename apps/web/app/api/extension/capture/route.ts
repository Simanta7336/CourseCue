import { NextRequest, NextResponse } from 'next/server';
import { ExtensionCaptureRequestSchema, matchCourse } from '@coursecue/shared';
import { extractDeadline } from '@/lib/ai/service';
import { createCapture, getCourses, getProfile, verifyExtensionToken } from '@/lib/dal';
import { hashToken } from '@/lib/dal/tokenAuth';
import { checkRateLimit, EXTENSION_CAPTURE_LIMIT } from '@/lib/rateLimit';

export async function POST(req: NextRequest) {
  try {
    // 1. Authenticate Extension Bearer Token
    const authHeader = req.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Missing or invalid Authorization header' }, { status: 401 });
    }

    const rawToken = authHeader.replace('Bearer ', '').trim();
    const tokenHash = hashToken(rawToken);
    const tokenRecord = await verifyExtensionToken(tokenHash);

    if (!tokenRecord || tokenRecord.revoked_at) {
      return NextResponse.json({ error: 'Invalid or revoked extension token' }, { status: 401 });
    }

    const userId = tokenRecord.user_id;

    // Rate limit: 30 requests per minute per user
    const rl = checkRateLimit(`ext-capture:${userId}`, EXTENSION_CAPTURE_LIMIT.limit, EXTENSION_CAPTURE_LIMIT.windowMs);
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please wait before capturing more deadlines.' },
        { status: 429, headers: { 'Retry-After': String(Math.ceil(rl.retryAfterMs / 1000)) } }
      );
    }

    // 2. Parse & Validate Extension Request
    const rawBody = await req.json();
    const validated = ExtensionCaptureRequestSchema.parse(rawBody);

    const profile = await getProfile(userId);
    const timezone = profile?.timezone || 'UTC';

    // 3. Run AI Deadline Extraction
    const extraction = await extractDeadline({
      text: validated.text,
      sourceType: 'chrome_extension',
      sourceUrl: validated.sourceUrl,
      sourcePageTitle: validated.sourcePageTitle,
      captureTimestamp: validated.captureTimestamp || new Date().toISOString(),
      timezone
    });

    // 4. Match against user's courses
    const courses = await getCourses(userId);
    const match = matchCourse(extraction.courseCode, extraction.courseName, courses);

    // 5. Store pending capture record
    const capture = await createCapture(userId, {
      user_id: userId,
      source_type: 'chrome_extension',
      source_url: validated.sourceUrl || null,
      source_page_title: validated.sourcePageTitle || null,
      source_text: validated.text,
      captured_at: validated.captureTimestamp || new Date().toISOString(),
      raw_extraction: extraction as unknown as Record<string, unknown>,
      course_id: match.matchedCourse ? match.matchedCourse.id : null,
      suggested_course_code: extraction.courseCode,
      suggested_title: extraction.title,
      suggested_task_type: extraction.taskType,
      suggested_due_date: extraction.dueDate,
      suggested_due_time: extraction.dueTime,
      suggested_submission_platform: extraction.submissionPlatform,
      suggested_description: extraction.description,
      confidence: extraction.confidence,
      ambiguities: extraction.ambiguities,
      status: 'pending'
    });

    const appBaseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const reviewUrl = `${appBaseUrl}/captures/${capture.id}`;

    return NextResponse.json({
      success: true,
      captureId: capture.id,
      reviewUrl,
      status: capture.status,
      message: 'Deadline extracted and pending confirmation'
    }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Extension capture failed';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
