import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getReminderPreferences, updateReminderPreferences } from '@/lib/dal';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const preferences = await getReminderPreferences(user.id);
    return NextResponse.json({ preferences });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error fetching reminders';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const updated = await updateReminderPreferences(user.id, body);

    return NextResponse.json({ success: true, preferences: updated });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error updating reminders';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
