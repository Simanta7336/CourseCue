import { NextRequest, NextResponse } from 'next/server';
import { CreateSemesterSchema } from '@coursecue/shared';
import { getCurrentUser } from '@/lib/auth';
import { createSemester, getSemesters } from '@/lib/dal';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const semesters = await getSemesters(user.id);
    return NextResponse.json({ semesters });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error fetching semesters';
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
    const validated = CreateSemesterSchema.parse(rawBody);

    const semester = await createSemester(user.id, validated);
    return NextResponse.json({ success: true, semester }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Validation error creating semester';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
