import crypto from 'crypto';
import bcrypt from 'bcrypt';
import { appError } from '../../../common/errors/AppError';
import * as usersRepo from '../../users/repositories/user.repo';
import { Email } from '../../../common/utils/email';
import * as cache from '../../../common/services/redisCache.service';
import { buildAuthUserKey } from '../../../common/middleware/auth';
import * as sessionService from './session.service';
import { hashToken } from '../utils/hashToken';

const EMAIL_CHANGE_TTL_SECONDS = 60 * 60; // 1 hour

const emailChangeKey = (hashedToken: string) => `email_change:${hashedToken}`;

const isUniqueViolation = (err: unknown) =>
  !!err && typeof err === 'object' && (err as { code?: string }).code === '23505';

/**
 * NOTE: signature now requires `currentPassword`.
 * Update the controller to pass it (and the validation schema to require it).
 */
export const requestChangeEmail = async (
  userId: number,
  newEmail: string,
  currentPassword: string,
) => {
  // Re-authenticate: a stolen access token alone must not be enough to hijack the email.
  const user = await usersRepo.findUserWithPasswordById(userId);
  if (!user) throw new appError('User not found', 404);

  const ok = await bcrypt.compare(String(currentPassword ?? ''), user.password_hash);
  if (!ok) throw new appError('Current password is incorrect', 401);

  if (await usersRepo.findUserByEmail(newEmail)) {
    throw new appError('Email already in use', 409);
  }

  const token = crypto.randomBytes(32).toString('hex');
  const hashedToken = hashToken(token);

  await cache.set(emailChangeKey(hashedToken), { userId, newEmail }, EMAIL_CHANGE_TTL_SECONDS);

  const verifyURL = `${process.env.APP_URL}/api/v1/auth/verify-email/${token}`;
  await new Email({ email: newEmail }, verifyURL).sendEmailChangeVerification();

  return { message: 'Verification email sent' };
};

export const verifyNewEmail = async (token: string) => {
  const hashedToken = hashToken(token);

  // One-time use, atomically.
  const payload = await cache.getDel<{ userId: number; newEmail: string }>(
    emailChangeKey(hashedToken),
  );
  if (!payload) throw new appError('Token invalid or expired', 400);

  // Re-check: someone else may have taken the address since the request was made.
  if (await usersRepo.findUserByEmail(payload.newEmail)) {
    throw new appError('Email already in use', 409);
  }

  try {
    await usersRepo.updateEmail(payload.userId, payload.newEmail);
  } catch (err) {
    if (isUniqueViolation(err)) throw new appError('Email already in use', 409);
    throw err;
  }

  // Identity changed => end every session and refresh cached auth data.
  await sessionService.revokeAllUserSessions(payload.userId);
  await cache.del(buildAuthUserKey(payload.userId));
};