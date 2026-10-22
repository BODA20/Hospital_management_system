import crypto from 'crypto';
import { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { appError } from '../errors/AppError';
import * as usersRepo from '../../modules/users/repositories/user.repo';
import * as cache from '../services/redisCache.service';
import { hashToken } from '../../modules/auth/utils/hashToken';

export type CachedAuthUser = {
  id: number;
  role: string;
  is_active: boolean;
};

type JwtPayload = {
  id: number;
  role: string;
  iat: number;
  exp: number;
};

// ── Secret: NO hardcoded fallback ─────────────────────────────────────────────
// If JWT_SECRET is missing the app must refuse to start, not silently sign /
// verify tokens with a guessable default.
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  throw new Error('JWT_SECRET is not defined. Refusing to start without it.');
}

// ── Access-Token Blacklist helpers ────────────────────────────────────────────
// Access tokens now live 15 minutes (see modules/auth/utils/accessToken.ts).
// Kept as an export for backward compatibility; logout itself now uses the
// token's REAL remaining lifetime instead of this constant.
const ACCESS_TOKEN_TTL_SECONDS = 15 * 60;

// The key is a HASH of the token, so raw tokens are never stored in Redis.
export function buildBlacklistKey(token: string): string {
  return `blacklist:${hashToken(token)}`;
}

export function buildAuthUserKey(userId: number): string {
  return `auth_user:${userId}`;
}

function safeEqualHex(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
}

export const protect: RequestHandler = async (req, _res, next) => {
  try {
    let token: string | undefined;
    const auth = req.headers.authorization;
    if (auth?.startsWith('Bearer ')) {
      token = auth.split(' ')[1];
    } else if (req.headers['x-access-token']) {
      token = String(req.headers['x-access-token']);
    } else if (req.query?.token) {
      token = String(req.query.token);
    } else if (req.body?.token) {
      token = String(req.body.token);
    }

    if (!token) {
      return next(new appError('You are not logged in', 401));
    }

    // ── Check if this is an appointment action token (e.g. "12.hash") ─────
    // SECURITY NOTE: a valid action token authenticates as { id: 0, role: 'patient' }
    // on EVERY route behind `protect`, never expires, and can't be revoked.
    // It should be moved to its own middleware used only on the appointment
    // action routes (and include an expiry).
    if (token.includes('.') && token.split('.').length === 2 && !isNaN(Number(token.split('.')[0]))) {
      const [apptIdStr, hash] = token.split('.');
      const apptId = Number(apptIdStr);
      const expectedHash = crypto
        .createHmac('sha256', JWT_SECRET)
        .update(String(apptId))
        .digest('hex');
      if (safeEqualHex(hash, expectedHash)) {
        (req as any).user = { id: 0, role: 'patient', is_action_token: true };
        return next();
      }
    }

    // ── 1. Fast Redis blacklist check ──────────────────────────────────────
    const isBlacklisted = await cache.exists(buildBlacklistKey(token));
    if (isBlacklisted) {
      return next(new appError('Token has been invalidated. Please log in again.', 401));
    }

    // ── 2. Verify JWT signature and expiry ─────────────────────────────────
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;

    // ── 3. Cache-first lookup: avoids a DB round-trip on every request ──────
    let cached = await cache.get<CachedAuthUser>(buildAuthUserKey(decoded.id));

    if (!cached) {
      // Cache miss — fetch minimal auth fields from DB and populate cache
      const dbUser = await usersRepo.findUserForAuth(decoded.id);

      if (!dbUser) {
        return next(
          new appError('The user belonging to this token no longer exists', 401),
        );
      }

      cached = {
        id: dbUser.id,
        role: dbUser.role,
        is_active: dbUser.is_active,
      };

      await cache.set(buildAuthUserKey(decoded.id), cached, 60); // 60 seconds TTL
    }

    // ── 4. Security checks using cached data ───────────────────────────────

    // Account must be active
    if (!cached.is_active) {
      return next(new appError('This account is deactivated', 403));
    }

    // (password_change_at check disabled — column not yet in DB)

    (req as any).user = {
      id: cached.id,
      role: cached.role,
    };

    next();
  } catch (e) {
    next(new appError('Invalid or expired token', 401));
  }
};

export const restrictTo = (...roles: string[]): RequestHandler => {
  return (req, _res, next) => {
    const userRole = (req as any).user?.role;

    const effectiveRole = userRole === 'owner' ? 'admin' : userRole;

    if (!effectiveRole || !roles.includes(effectiveRole)) {
      return next(
        new appError('You do not have permission to perform this action', 403),
      );
    }

    next();
  };
};

export const assertCanManageUser = (actor: any, target: any) => {
  if (actor.role === 'admin') {
    if (target.role === 'owner' || target.role === 'admin') {
      throw new appError('You do not have permission to modify this privileged user', 403);
    }
  }
  
  if (actor.role === 'owner') {
    if (target.id === actor.id) {
      throw new appError('Owner cannot perform destructive actions or role changes on self', 403);
    }
  }
};

export { ACCESS_TOKEN_TTL_SECONDS };