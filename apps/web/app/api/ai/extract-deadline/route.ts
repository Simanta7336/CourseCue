import { NextRequest, NextResponse } from 'next/server';
import { ExtractDeadlineRequestSchema } from '@coursecue/shared';
import { extractDeadline } from '@/lib/ai/service';
import { getCurrentUser } from '@/lib/auth';
import { getProfile } from '@/lib/dal';
import { checkRateLimit, AI_EXTRACT_LIMIT } from '@/lib/rateLimit';

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Rate limit: 20 requests per minute per user
    const rl = checkRateLimit(`ai-extract:${user.id}`, AI_EXTRACT_LIMIT.limit, AI_EXTRACT_LIMIT.windowMs);
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please wait before extracting more deadlines.' },
        { status: 429, headers: { 'Retry-After': String(Math.ceil(rl.retryAfterMs / 1000)) } }
      );
    }

    const rawBody = await req.json();
    const validatedRequest = ExtractDeadlineRequestSchema.parse(rawBody);

    // If user has a saved timezone, default to that
    if (!rawBody.timezone) {
      const profile = await getProfile(user.id);
      if (profile?.timezone) {
        validatedRequest.timezone = profile.timezone;
      }
    }

    const result = await extractDeadline(validatedRequest);
    return NextResponse.json(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to extract deadline';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
