import { NextRequest, NextResponse } from 'next/server';
import { CreateDeadlineSchema } from '@coursecue/shared';
import { getCurrentUser } from '@/lib/auth';
import { createDeadline, getDeadlines } from '@/lib/dal';

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const statusFilter = searchParams.get('status'); // 'upcoming', 'completed', 'overdue', 'all'
    const courseFilter = searchParams.get('courseId');
    const searchQuery = searchParams.get('search')?.toLowerCase();

    let deadlines = await getDeadlines(user.id);

    if (courseFilter && courseFilter !== 'all') {
      deadlines = deadlines.filter(d => d.course_id === courseFilter);
    }

    if (searchQuery) {
      deadlines = deadlines.filter(
        d =>
          d.title.toLowerCase().includes(searchQuery) ||
          d.description?.toLowerCase().includes(searchQuery) ||
          d.course?.course_code.toLowerCase().includes(searchQuery) ||
          d.course?.course_name.toLowerCase().includes(searchQuery)
      );
    }

    if (statusFilter && statusFilter !== 'all') {
      deadlines = deadlines.filter(d => d.status === statusFilter);
    }

    return NextResponse.json({ deadlines });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error fetching deadlines';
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
    const validated = CreateDeadlineSchema.parse(rawBody);

    const deadline = await createDeadline(user.id, validated);
    return NextResponse.json({ success: true, deadline }, { status: 201 });
  } catch (err: unknown) {
    let message = 'Validation error creating deadline';
    if (err instanceof Error) {
      message = err.message;
    }
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
