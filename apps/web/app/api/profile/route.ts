import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getProfile, upsertProfile } from '@/lib/dal';

export async function PATCH(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { displayName, timezone } = body;

    const updates: Record<string, string> = {};
    if (typeof displayName === 'string' && displayName.trim()) {
      updates.display_name = displayName.trim();
    }
    if (typeof timezone === 'string' && timezone.trim()) {
      updates.timezone = timezone.trim();
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: 'No valid fields to update' }, { status: 400 });
    }

    const profile = await upsertProfile({ id: user.id, ...updates });

    return NextResponse.json({
      success: true,
      profile: {
        displayName: profile.display_name,
        timezone: profile.timezone,
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error updating profile';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
