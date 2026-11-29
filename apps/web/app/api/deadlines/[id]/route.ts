import { NextRequest, NextResponse } from 'next/server';
import { UpdateDeadlineSchema } from '@coursecue/shared';
import { getCurrentUser } from '@/lib/auth';
import { deleteDeadline, getDeadline, updateDeadline } from '@/lib/dal';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const deadline = await getDeadline(params.id, user.id);
    if (!deadline) {
      return NextResponse.json({ error: 'Deadline not found' }, { status: 404 });
    }

    return NextResponse.json({ deadline });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error fetching deadline';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const rawBody = await req.json();
    const validated = UpdateDeadlineSchema.parse(rawBody);

    const updated = await updateDeadline(params.id, user.id, validated);
    if (!updated) {
      return NextResponse.json({ error: 'Deadline not found or unauthorized' }, { status: 404 });
    }

    return NextResponse.json({ success: true, deadline: updated });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error updating deadline';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const success = await deleteDeadline(params.id, user.id);
    if (!success) {
      return NextResponse.json({ error: 'Deadline not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error deleting deadline';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
