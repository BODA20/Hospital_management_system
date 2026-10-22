import crypto from 'crypto';
import { appError } from '../../../common/errors/AppError';
import * as usersRepo from '../../users/repositories/user.repo';
import { Email } from '../../../common/utils/email';
import db from '../../../config/db';
import * as cache from '../../../common/services/redisCache.service';
import { buildAuthUserKey } from '../../../common/middleware/auth';
import { hashToken } from '../utils/hashToken';

const OTP_TTL_SECONDS = 10 * 60;
const OTP_MAX_ATTEMPTS = 5;
const OTP_RESEND_COOLDOWN_SECONDS = 60;

const otpKey = (email: string) => `otp:${email}`;
const attemptsKey = (email: string) => `otp_attempts:${email}`;
const cooldownKey = (email: string) => `otp_cooldown:${email}`;

// randomInt's upper bound is exclusive -> 1_000_000 makes 999999 reachable.
const generateOtp = () => crypto.randomInt(100000, 1_000_000).toString();

function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
}

/** Generates an OTP, stores ONLY its hash in Redis, and emails it (non-blocking). */
export async function issueOtp(userId: number, email: string, fullName: string) {
  const otp = generateOtp();

  await cache.set(otpKey(email), { otpHash: hashToken(otp), userId }, OTP_TTL_SECONDS);
  await cache.del(attemptsKey(email)); // a fresh code gets a fresh attempt budget

  setImmediate(async () => {
    try {
      // The OTP is only ever logged in local development.
      if (process.env.NODE_ENV === 'development') {
        console.log(`[DEV OTP] ${email}: ${otp}`);
      }
      await new Email({ email, name: fullName }, '').sendOTP(otp);
    } catch (err: any) {
      console.error('[OTP Mailer Error]:', err?.message ?? err);
    }
  });
}

export async function verifyOTP(email: string, otp: string) {
  // Brute-force protection: max N guesses per code.
  const attempts = await cache.incr(attemptsKey(email), OTP_TTL_SECONDS);
  if (attempts > OTP_MAX_ATTEMPTS) {
    await cache.del(otpKey(email));
    throw new appError('Too many attempts. Please request a new code.', 429);
  }

  const cached = await cache.get<{ otpHash: string; userId: number }>(otpKey(email));
  if (!cached || !safeEqual(cached.otpHash, hashToken(String(otp).trim()))) {
    throw new appError('Invalid or expired OTP code', 400);
  }

  const user = await usersRepo.findUserByEmail(email);
  if (!user) {
    throw new appError('Invalid or expired OTP code', 400);
  }

  // Only a FIRST-TIME verification may activate the account.
  // Already-verified users (e.g. deactivated by an admin) are never re-activated.
  if (user.is_verified === false) {
    await (db('users') as any)
      .where({ id: cached.userId })
      .update({ is_verified: true, is_active: true });
  }

  await cache.del(otpKey(email));
  await cache.del(attemptsKey(email));
  await cache.del(buildAuthUserKey(cached.userId));

  return { message: 'Email verified successfully. Account activated.' };
}

export async function resendOTP(email: string) {
  // Cooldown is checked BEFORE the user lookup so it can't be used to probe emails.
  const requests = await cache.incr(cooldownKey(email), OTP_RESEND_COOLDOWN_SECONDS);
  if (requests > 1) {
    throw new appError('Please wait a minute before requesting another code.', 429);
  }

  const user = await usersRepo.findUserByEmail(email);

  // Same response whether or not the account exists / is already verified.
  if (user && user.is_verified === false) {
    await issueOtp(user.id, user.email, user.full_name);
  }

  return {
    message: 'If that email is registered and not yet verified, a new code has been sent.',
  };
}