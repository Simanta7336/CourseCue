import { NextRequest, NextResponse } from 'next/server';
import { getDeadlines, verifyExtensionToken } from '@/lib/dal';
import { hashToken } from '@/lib/dal/tokenAuth';
import { formatDeadlineDue, getDeadlineUrgency } from '@coursecue/shared';

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const rawToken = authHeader.replace('Bearer ', '').trim();
    const tokenHash = hashToken(rawToken);
    const tokenRecord = await verifyExtensionToken(tokenHash);

    if (!tokenRecord || tokenRecord.revoked_at) {
      return NextResponse.json({ error: 'Invalid or revoked token' }, { status: 401 });
    }

    const deadlines = await getDeadlines(tokenRecord.user_id);
    const upcoming = deadlines
      .filter(d => d.status === 'upcoming')
      .slice(0, 3)
      .map(d => {
        const urgency = getDeadlineUrgency(d.due_date, d.due_time, d.has_specific_time, false);
        return {
          id: d.id,
          title: d.title,
          courseCode: d.course?.course_code || 'General',
          courseColor: d.course?.color_key || 'indigo',
          formattedDue: formatDeadlineDue(d.due_date, d.due_time, d.has_specific_time),
          relativeText: urgency.relativeText,
          badgeVariant: urgency.badgeVariant,
          taskType: d.task_type
        };
      });

    return NextResponse.json({ upcoming });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error fetching upcoming';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
