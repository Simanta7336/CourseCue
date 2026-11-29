import { NextRequest, NextResponse } from 'next/server';
import { GenerateExtensionTokenSchema } from '@coursecue/shared';
import { getCurrentUser } from '@/lib/auth';
import { createExtensionToken, getExtensionTokens, revokeExtensionToken } from '@/lib/dal';
import { generateSecureDeviceToken } from '@/lib/dal/tokenAuth';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const tokens = await getExtensionTokens(user.id);
    const sanitized = tokens.map(t => ({
      id: t.id,
      label: t.label,
      created_at: t.created_at,
      last_used_at: t.last_used_at,
      revoked_at: t.revoked_at,
      is_active: !t.revoked_at
    }));

    return NextResponse.json({ tokens: sanitized });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error fetching extension tokens';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const rawBody = await req.json().catch(() => ({}));
    const validated = GenerateExtensionTokenSchema.parse(rawBody);

    const { rawToken, tokenHash } = generateSecureDeviceToken();
    const tokenRecord = await createExtensionToken(user.id, validated.label, tokenHash);

    return NextResponse.json({
      success: true,
      token: rawToken, // Displayed to user ONCE
      id: tokenRecord.id,
      label: tokenRecord.label,
      message: 'Store this token securely in the CourseCue browser extension. It will not be shown again.'
    }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error generating token';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const tokenId = searchParams.get('id');
    if (!tokenId) {
      return NextResponse.json({ error: 'Token ID is required' }, { status: 400 });
    }

    const revoked = await revokeExtensionToken(tokenId, user.id);
    return NextResponse.json({ success: revoked });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error revoking token';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
