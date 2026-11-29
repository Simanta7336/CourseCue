import { NextRequest, NextResponse } from 'next/server';
import { CreateCourseSchema } from '@coursecue/shared';
import { getCurrentUser } from '@/lib/auth';
import { createCourse, getCourses } from '@/lib/dal';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const courses = await getCourses(user.id);
    return NextResponse.json({ courses });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error fetching courses';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const rawBody = await req.json();
    const validated = CreateCourseSchema.parse(rawBody);

    const course = await createCourse(user.id, validated);
    return NextResponse.json({ success: true, course }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Validation error creating course';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
