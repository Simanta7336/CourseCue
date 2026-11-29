import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser, setCurrentUserSession, clearUserSession } from '@/lib/auth';
import { getProfile, upsertProfile } from '@/lib/dal';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ authenticated: false, user: null });
  }

  const profile = await getProfile(user.id);
  return NextResponse.json({
    authenticated: true,
    user: {
      id: user.id,
      email: user.email,
      displayName: profile?.display_name || user.displayName,
      timezone: profile?.timezone || 'UTC',
      onboardingCompleted: profile?.onboarding_completed || false
    }
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, displayName, userId } = body;

    const id = userId || `user_${Date.now()}`;
    await setCurrentUserSession(id, email || 'student@university.edu', displayName || 'Student');

    return NextResponse.json({ success: true, userId: id });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Auth error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE() {
  await clearUserSession();
  return NextResponse.json({ success: true });
}
