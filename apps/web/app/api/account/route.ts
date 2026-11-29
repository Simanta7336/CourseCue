import { NextResponse } from 'next/server';
import { getCurrentUser, clearUserSession } from '@/lib/auth';
import { deleteUserAccount } from '@/lib/dal';
import { checkRateLimit, ACCOUNT_DELETE_LIMIT } from '@/lib/rateLimit';

export async function DELETE() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Rate limit account deletion
    const rl = checkRateLimit(
      `account-delete:${user.id}`,
      ACCOUNT_DELETE_LIMIT.limit,
      ACCOUNT_DELETE_LIMIT.windowMs
    );
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Too many deletion attempts. Please try again later.' },
        { status: 429 }
      );
    }

    // Cascade-delete all user data
    await deleteUserAccount(user.id);

    // Clear session cookies
    await clearUserSession();

    return NextResponse.json({
      success: true,
      message: 'Account and all associated data have been permanently deleted.'
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error deleting account';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
