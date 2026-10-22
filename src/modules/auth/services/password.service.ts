import crypto from 'crypto';
import bcrypt from 'bcrypt';
import { appError } from '../../../common/errors/AppError';
import * as usersRepo from '../../users/repositories/user.repo';
import * as authRepo from '../repositories/auth.repo';
import { Email } from '../../../common/utils/email';
import * as cache from '../../../common/services/redisCache.service';
import { buildAuthUserKey } from '../../../common/middleware/auth';
import * as sessionService from './session.service';
import { hashToken } from '../utils/hashToken';

const PASSWORD_RESET_TTL_SECONDS = 15 * 60;
const GENERIC_MESSAGE = 'If that email is registered, a reset link has been sent.';

const resetKey = (hashedToken: string) => `pwd_reset:${hashedToken}`;
// Points from a user to their ONE currently-valid reset token.
const resetUserKey = (userId: number) => `pwd_reset_user:${userId}`;

function getResetBaseUrl(): string {
  const base = process.env.FRONTEND_URL ?? process.env.APP_URL;
  if (!base) throw new Error('FRONTEND_URL or APP_URL must be defined');
  return base;
}

export const forgotPassword = async (email: string) => {
  // Config problems fail the same way for every email (no existence leak).
  const baseUrl = getResetBaseUrl();

  const user = await usersRepo.findUserByEmail(email);
  if (!user) return { message: GENERIC_MESSAGE };

  // Invalidate any previous, still-valid reset link for this user.
  const previous = await cache.get<{ hashedToken: string }>(resetUserKey(user.id));
  if (previous) await cache.del(resetKey(previous.hashedToken));

  const resetToken = crypto.randomBytes(32).toString('hex');
  const hashedToken = hashToken(resetToken);

  await cache.set(resetKey(hashedToken), { userId: user.id }, PASSWORD_RESET_TTL_SECONDS);
  await cache.set(resetUserKey(user.id), { hashedToken }, PASSWORD_RESET_TTL_SECONDS);

  const resetURL = `${baseUrl}/reset-password/${resetToken}`;

  // Fire-and-forget: response time and status must not depend on whether
  // the email exists or whether the mailer succeeds.
  setImmediate(async () => {
    try {
      await new Email({ email: user.email, name: user.full_name }, resetURL).sendPasswordReset();
    } catch (err: any) {
      console.error('[Password reset mailer error]:', err?.message ?? err);
    }
  });

  return { message: GENERIC_MESSAGE };
};

export const resetPassword = async (token: string, newPassword: string) => {
  const hashedToken = hashToken(token);

  // GETDEL: the link is consumed atomically, so it can't be used twice in parallel.
  const payload = await cache.getDel<{ userId: number }>(resetKey(hashedToken));
  if (!payload) {
    throw new appError('Token invalid or expired', 400);
  }
  await cache.del(resetUserKey(payload.userId));

  const rounds = Number(process.env.BCRYPT_SALT_ROUNDS || 12);
  const hashedPassword = await bcrypt.hash(newPassword, rounds);

  // Also sets password_change_at, which invalidates existing access tokens.
  await authRepo.UpdatePassword(payload.userId, hashedPassword);

  // Password changed => every refresh session is dead (a stolen account gets kicked out).
  await sessionService.revokeAllUserSessions(payload.userId);
  await cache.del(buildAuthUserKey(payload.userId));

  return { userId: payload.userId };
};