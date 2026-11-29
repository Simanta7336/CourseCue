import crypto from 'crypto';

export function hashToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export function generateSecureDeviceToken(): { rawToken: string; tokenHash: string } {
  const randomBytes = crypto.randomBytes(32).toString('hex');
  const rawToken = `cc_ext_${randomBytes}`;
  const tokenHash = hashToken(rawToken);
  return { rawToken, tokenHash };
}
