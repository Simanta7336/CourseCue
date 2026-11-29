import { NextRequest, NextResponse } from 'next/server';
import { CreateDeadlineSchema } from '@coursecue/shared';
import { getCurrentUser } from '@/lib/auth';
import { createDeadline, updateCaptureStatus } from '@/lib/dal';
import { ZodError } from 'zod';

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const rawBody = await req.json();
    const validatedDeadline = CreateDeadlineSchema.parse(rawBody);

    // 1. Create the confirmed deadline
    const deadline = await createDeadline(user.id, validatedDeadline);

    // 2. Mark the capture as confirmed
    await updateCaptureStatus(params.id, 'confirmed', user.id);

    return NextResponse.json({
      success: true,
      deadline,
      message: 'Deadline successfully confirmed and saved'
    });
  } catch (err: unknown) {
    let message = 'Failed to confirm deadline';
    if (err instanceof ZodError) {
      message = err.errors.map(e => `${e.path.join('.')}: ${e.message}`).join('; ');
    } else if (err instanceof Error) {
      message = err.message;
    }
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
