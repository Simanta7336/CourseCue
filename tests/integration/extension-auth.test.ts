import { describe, it, expect } from 'vitest';
import {
  createExtensionToken,
  verifyExtensionToken,
  revokeExtensionToken
} from '@/lib/dal';
import { generateSecureDeviceToken, hashToken } from '@/lib/dal/tokenAuth';

describe('Extension Token Authentication & Security Tests', () => {
  const userId = 'student-extension-test';

  it('generates secure cryptographic device tokens and stores only hashes', async () => {
    const { rawToken, tokenHash } = generateSecureDeviceToken();

    expect(rawToken.startsWith('cc_ext_')).toBe(true);
    expect(tokenHash).toBe(hashToken(rawToken));

    // Register token in database
    const createdToken = await createExtensionToken(userId, 'Chrome on MacBook', tokenHash);

    expect(createdToken.id).toBeDefined();
    expect(createdToken.user_id).toBe(userId);
    expect(createdToken.token_hash).toBe(tokenHash);
    expect(createdToken.token_hash).not.toBe(rawToken); // Plaintext is NOT stored
  });

  it('authenticates a valid device token and updates last_used_at', async () => {
    const { rawToken, tokenHash } = generateSecureDeviceToken();
    await createExtensionToken(userId, 'Chrome Workstation', tokenHash);

    // Extension sends rawToken -> server hashes and verifies
    const incomingHash = hashToken(rawToken);
    const verified = await verifyExtensionToken(incomingHash);

    expect(verified).not.toBeNull();
    expect(verified?.user_id).toBe(userId);
    expect(verified?.last_used_at).toBeDefined();
  });

  it('rejects an invalid or forged extension token', async () => {
    const forgedToken = 'cc_ext_forged_random_hex_string_12345';
    const incomingHash = hashToken(forgedToken);

    const verified = await verifyExtensionToken(incomingHash);
    expect(verified).toBeNull();
  });

  it('immediately rejects a revoked extension token', async () => {
    const { rawToken, tokenHash } = generateSecureDeviceToken();
    const tokenRecord = await createExtensionToken(userId, 'Stolen Laptop Chrome', tokenHash);

    // Verify it was initially active
    let verified = await verifyExtensionToken(tokenHash);
    expect(verified).not.toBeNull();

    // User revokes device from CourseCue Settings
    const revoked = await revokeExtensionToken(tokenRecord.id, userId);
    expect(revoked).toBe(true);

    // Next extension API call must be rejected
    verified = await verifyExtensionToken(tokenHash);
    expect(verified).toBeNull();
  });
});
