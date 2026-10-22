import { generateRefreshToken } from '../utils/generateToken';
import { hashToken } from '../utils/hashToken';
import { appError } from '../../../common/errors/AppError';
import * as cache from '../../../common/services/redisCache.service';

const REFRESH_EXPIRES_DAYS = 7;
const REFRESH_TTL_SECONDS = REFRESH_EXPIRES_DAYS * 24 * 60 * 60;

const sessionKey = (hash: string) => `rt:${hash}`;
// Marker left behind when a token is ROTATED (not when it is logged out).
const rotatedKey = (hash: string) => `rt_used:${hash}`;
// Redis SET of all active token hashes for a user.
const userSessionsKey = (userId: number) => `user_rt:${userId}`;

export async function createSession(userId: number) {
  const refreshToken = generateRefreshToken();
  const hash = hashToken(refreshToken);

  await cache.set(sessionKey(hash), { userId }, REFRESH_TTL_SECONDS);
  await cache.sAdd(userSessionsKey(userId), hash, REFRESH_TTL_SECONDS);

  return { refreshToken };
}

/**
 * Rotates a refresh token.
 *  - GETDEL makes "read + revoke" atomic: only ONE concurrent request wins.
 *  - If the token is gone but has a rotation marker, a rotated token was
 *    replayed => theft signal => revoke ALL of that user's sessions.
 *  - Tokens removed by logout / password change have no marker => plain 401.
 */
export async function rotateSession(oldToken: string) {
  const oldHash = hashToken(oldToken);

  const session = await cache.getDel<{ userId: number }>(sessionKey(oldHash));

  if (!session) {
    const rotated = await cache.get<{ userId: number }>(rotatedKey(oldHash));
    if (rotated) {
      await revokeAllUserSessions(rotated.userId);
    }
    throw new appError('Invalid refresh token', 401);
  }

  await cache.set(rotatedKey(oldHash), { userId: session.userId }, REFRESH_TTL_SECONDS);
  await cache.sRem(userSessionsKey(session.userId), oldHash);

  const newToken = generateRefreshToken();
  const newHash = hashToken(newToken);

  await cache.set(sessionKey(newHash), { userId: session.userId }, REFRESH_TTL_SECONDS);
  await cache.sAdd(userSessionsKey(session.userId), newHash, REFRESH_TTL_SECONDS);

  return {
    refreshToken: newToken,
    userId: session.userId,
  };
}

export async function revokeSession(refreshToken: string) {
  const hash = hashToken(refreshToken);
  const session = await cache.getDel<{ userId: number }>(sessionKey(hash));
  if (session) {
    await cache.sRem(userSessionsKey(session.userId), hash);
  }
}

export async function revokeAllUserSessions(userId: number) {
  const hashes = await cache.sMembers(userSessionsKey(userId));
  await Promise.all(hashes.map((hash) => cache.del(sessionKey(hash))));
  await cache.del(userSessionsKey(userId));
}