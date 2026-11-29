import { NextRequest, NextResponse } from 'next/server';
import { ExtractDeadlineRequestSchema, matchCourse } from '@coursecue/shared';
import { extractDeadline } from '@/lib/ai/service';
import { getCurrentUser } from '@/lib/auth';
import { createCapture, getCourses, getProfile } from '@/lib/dal';

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const rawBody = await req.json();
    const validatedRequest = ExtractDeadlineRequestSchema.parse(rawBody);

    const profile = await getProfile(user.id);
    const timezone = profile?.timezone || validatedRequest.timezone || 'UTC';

    // 1. Run AI Extraction
    const extraction = await extractDeadline({
      ...validatedRequest,
      timezone
    });

    // 2. Perform Course Matching against enrolled courses
    const userCourses = await getCourses(user.id);
    const match = matchCourse(extraction.courseCode, extraction.courseName, userCourses);

    // 3. Create Pending Capture Record
    const capture = await createCapture(user.id, {
      user_id: user.id,
      source_type: validatedRequest.sourceType || 'pasted_text',
      source_url: validatedRequest.sourceUrl || null,
      source_page_title: validatedRequest.sourcePageTitle || null,
      source_text: validatedRequest.text,
      captured_at: validatedRequest.captureTimestamp || new Date().toISOString(),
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

    return NextResponse.json({
      success: true,
      captureId: capture.id,
      reviewUrl: `/captures/${capture.id}`,
      extraction,
      matchedCourse: match.matchedCourse,
      status: capture.status
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to create capture';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
