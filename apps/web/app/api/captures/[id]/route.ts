import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getCapture, getCourses, getDeadlines, updateCaptureStatus } from '@/lib/dal';
import { detectDuplicateDeadline, matchCourse } from '@coursecue/shared';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const capture = await getCapture(params.id, user.id);
    if (!capture) {
      return NextResponse.json({ error: 'Capture not found' }, { status: 404 });
    }

    // Load user courses and existing deadlines for duplicate detection
    const courses = await getCourses(user.id);
    const deadlines = await getDeadlines(user.id);

    // Auto-match course if not explicitly set
    let matchedCourse = capture.course_id
      ? courses.find(c => c.id === capture.course_id) || null
      : null;

    if (!matchedCourse && capture.suggested_course_code) {
      const match = matchCourse(capture.suggested_course_code, null, courses);
      matchedCourse = match.matchedCourse;
    }

    // Run duplicate check if title and date exist
    const duplicateCheck = capture.suggested_title && capture.suggested_due_date
      ? detectDuplicateDeadline(
          {
            courseId: matchedCourse?.id || null,
            title: capture.suggested_title,
            dueDate: capture.suggested_due_date,
            dueTime: capture.suggested_due_time
          },
          deadlines
        )
      : { isDuplicate: false, confidence: 0, existingDeadline: null, reason: null };

    return NextResponse.json({
      capture,
      courses,
      matchedCourse,
      duplicateCheck
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error fetching capture';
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

    const body = await req.json();
    const status = body.status as 'pending' | 'confirmed' | 'dismissed';

    const updated = await updateCaptureStatus(params.id, status, user.id);
    return NextResponse.json({ success: true, capture: updated });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error updating capture';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
