import { cookies } from 'next/headers';
import { getProfile, upsertProfile } from './dal';

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const cookieStore = cookies();
  const sessionUserId = cookieStore.get('coursecue_user_id')?.value || 'demo-user-alex';
  const sessionEmail = cookieStore.get('coursecue_user_email')?.value || 'alex@university.edu';

  const profile = await getProfile(sessionUserId);

  return {
    id: sessionUserId,
    email: sessionEmail,
    displayName: profile?.display_name || 'Alex Rivers'
  };
}

export async function setCurrentUserSession(userId: string, email: string, displayName?: string) {
  const cookieStore = cookies();
  cookieStore.set('coursecue_user_id', userId, { path: '/', httpOnly: true, sameSite: 'lax' });
  cookieStore.set('coursecue_user_email', email, { path: '/', httpOnly: true, sameSite: 'lax' });

  if (displayName) {
    await upsertProfile({ id: userId, display_name: displayName });
  }
}

export async function clearUserSession() {
  const cookieStore = cookies();
  cookieStore.delete('coursecue_user_id');
  cookieStore.delete('coursecue_user_email');
}
