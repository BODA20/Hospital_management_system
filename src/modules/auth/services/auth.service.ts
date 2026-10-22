import bcrypt from 'bcrypt';
import { appError } from '../../../common/errors/AppError';
import type { PublicUser } from '../../users/user.types';
import { UserRole } from '../../users/user.types';
import type { ChangePasswordDTO, LoginDTO, SignupDTO } from '../auth.validation';
import * as usersRepo from '../../users/repositories/user.repo';
import * as authRepo from '../repositories/auth.repo';
import { assertValidEmailDomain } from '../../../common/utils/dnsValidator';
import * as sessionService from './session.service';
import * as otpService from './otp.service';
import db from '../../../config/db';
import * as patientRepo from '../../patients/repositories/patient.repository';
import * as cache from '../../../common/services/redisCache.service';
import { buildBlacklistKey, buildAuthUserKey } from '../../../common/middleware/auth';
import { signAccessToken, getRemainingTtlSeconds } from '../utils/accessToken';
import { normalizePhone } from '../../../common/utils/phone';
import { handleUserDbError } from '../../../common/utils/dbErrors';

const BCRYPT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS || 12);

// Compared against when the email doesn't exist, so a missing user costs the
// same time as a wrong password (no timing-based email enumeration).
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', BCRYPT_ROUNDS);

const isUniqueViolation = (err: unknown) =>
  !!err && typeof err === 'object' && (err as { code?: string }).code === '23505';

// ── Refresh ──────────────────────────────────────────────────────────────────

export async function refresh(refreshToken: string) {
  if (!refreshToken) {
    throw new appError('Refresh token is required', 400);
  }

  const { userId, refreshToken: newToken } = await sessionService.rotateSession(refreshToken);

  // Re-fetch to get the CURRENT role / status (they may have changed since login).
  const user = await usersRepo.findUserById(userId);

  // A deactivated / unverified / deleted user must not keep minting access tokens.
  if (!user || !user.is_active || user.is_verified === false) {
    await sessionService.revokeAllUserSessions(userId);
    throw new appError('Session is no longer valid. Please log in again.', 401);
  }

  const accessToken = signAccessToken({ id: userId, role: user.role });

  return { accessToken, refreshToken: newToken };
}

// ── Signup ───────────────────────────────────────────────────────────────────

export async function signup(dto: SignupDTO) {
  const existing = await usersRepo.findUserByEmail(dto.email);
  if (existing) {
    if (existing.is_verified === false) {
      const err: any = new appError('Account already registered but pending verification', 409);
      err.requiresVerification = true;
      throw err;
    }
    // Kept as 409 for UX; protected by the auth rate limiter.
    throw new appError('Email already in use', 409);
  }

  // Runs AFTER the duplicate check so repeats don't waste a DNS query.
  await assertValidEmailDomain(dto.email);

  const password_hash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);

  // Public signup always creates a PATIENT. Doctor / nurse accounts should be
  // created by a separate admin-only flow, not by this function.
  const role = UserRole.PATIENT;

  const normalizedPhone = dto.phone ? normalizePhone(dto.phone) : null;

  let user;
  try {
    user = await db.transaction(async (trx) => {
      const newUser = await usersRepo.createUser(
        {
          full_name: dto.full_name,
          email: dto.email,
          password_hash,
          phone: normalizedPhone,
          role,
        },
        trx,
      );

      await (trx('users') as any).where({ id: newUser.id }).update({ is_verified: false });
      await patientRepo.createBasePatient(newUser.id, trx);

      return newUser;
    });
  } catch (err) {
    handleUserDbError(err);
  }

  await otpService.issueOtp(user.id, dto.email, dto.full_name);

  return {
    message: 'User registered successfully. An OTP verification code has been sent to your email.',
    user: { ...user, is_verified: false },
    otpRequired: true,
  };
}

// ── Login ────────────────────────────────────────────────────────────────────

export async function login(
  dto: LoginDTO,
): Promise<{ accessToken: string; user: PublicUser; refreshToken: string }> {
  const user = await usersRepo.findUserByEmail(dto.email);

  // Password is checked FIRST (always, even for unknown emails), so account
  // status is only revealed to someone who actually knows the password.
  // No trim(): signup hashes the password exactly as typed.
  const ok = await bcrypt.compare(String(dto.password ?? ''), user?.password_hash ?? DUMMY_HASH);
  if (!user || !ok) throw new appError('Invalid email or password', 401);

  if (!user.is_active) throw new appError('Account is deactivated', 403);

  if (user.is_verified === false) {
    const err: any = new appError('Please verify your email address first', 403);
    err.requiresVerification = true;
    throw err;
  }

  const accessToken = signAccessToken({ id: user.id, role: user.role });
  const { refreshToken } = await sessionService.createSession(user.id);

  const userWithDept = await usersRepo.findUserByIdWithDepartment(user.id);

  const publicUser: any = {
    id: user.id,
    full_name: user.full_name,
    email: user.email,
    phone: user.phone || userWithDept?.phone || null,
    role: user.role as UserRole,
    is_active: user.is_active,
    created_at: user.created_at,
    department_id: userWithDept?.department_id,
    department_name: userWithDept?.department_name,
  };

  return { accessToken, refreshToken, user: publicUser };
}

// ── Logout ───────────────────────────────────────────────────────────────────

/**
 * 1. Blacklists the access token for exactly its REMAINING lifetime.
 * 2. Revokes the refresh session.
 */
export async function logout(refreshToken?: string, accessToken?: string) {
  if (accessToken) {
    const ttl = getRemainingTtlSeconds(accessToken);
    if (ttl > 0) {
      await cache.set(buildBlacklistKey(accessToken), '1', ttl);
    }
  }

  if (refreshToken) {
    await sessionService.revokeSession(refreshToken);
  }

  return { message: 'Logged out successfully' };
}

// ── Change Password (authenticated) ──────────────────────────────────────────

export async function changePassword(userId: number, dto: ChangePasswordDTO) {
  const user = await usersRepo.findUserWithPasswordById(userId);
  if (!user) {
    throw new appError('User not found', 404);
  }

  const ok = await bcrypt.compare(String(dto.current_password ?? ''), user.password_hash);
  if (!ok) {
    throw new appError('Current password is incorrect', 401);
  }

  if (dto.current_password === dto.new_password) {
    throw new appError('New password must be different', 400);
  }

  const hashedPassword = await bcrypt.hash(dto.new_password, BCRYPT_ROUNDS);

  await authRepo.changepassword(userId, hashedPassword);
  await sessionService.revokeAllUserSessions(userId);
  await cache.del(buildAuthUserKey(userId));
}

// ── Re-exports: the controller keeps importing everything from auth.service ──

export { verifyOTP, resendOTP } from './otp.service';
export { forgotPassword, resetPassword } from './password.service';
export { requestChangeEmail, verifyNewEmail } from './emailChange.service';