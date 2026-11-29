import { NextRequest, NextResponse } from 'next/server';
import { UpdateCourseSchema } from '@coursecue/shared';
import { getCurrentUser } from '@/lib/auth';
import { deleteCourse, updateCourse } from '@/lib/dal';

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
    const validated = UpdateCourseSchema.parse(rawBody);

    const updated = await updateCourse(params.id, user.id, validated);
    if (!updated) {
      return NextResponse.json({ error: 'Course not found or unauthorized' }, { status: 404 });
    }

    return NextResponse.json({ success: true, course: updated });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error updating course';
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

    const success = await deleteCourse(params.id, user.id);
    if (!success) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error deleting course';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
