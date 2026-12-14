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
  password_change_at?: string | Date | null;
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

export const protect: RequestHandler = async (req, _res, next) => {
  try {
    let token: string | undefined;
    const auth = req.headers.authorization;
    if (auth?.startsWith('Bearer ')) {
      token = auth.split(' ')[1]?.trim();
    }

    if (!token) {
      return next(new appError('You are not logged in', 401));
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
        password_change_at: dbUser.password_change_at ?? null,
      };

      await cache.set(buildAuthUserKey(decoded.id), cached, 60); // 60 seconds TTL
    }

    // ── 4. Security checks using cached data ───────────────────────────────

    // Account must be active
    if (!cached.is_active) {
      return next(new appError('This account is deactivated', 403));
    }

    // Invalidate tokens issued before the user's most recent password change/reset
    if (cached.password_change_at) {
      const changedAtMs = new Date(cached.password_change_at).getTime();
      if (!Number.isNaN(changedAtMs) && decoded.iat * 1000 < changedAtMs) {
        return next(new appError('User recently changed password. Please log in again.', 401));
      }
    }

    (req as any).user = {
      id: cached.id,
      role: cached.role,
    };

    next();
  } catch (e) {
    next(new appError('Invalid or expired token', 401));
  }
};

export const isAdminOrOwner = (role?: string | null): boolean =>
  role === 'admin' || role === 'owner';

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

export const assertCanManageUser = (
  actor: any,
  target: any,
  requestedRole?: string,
) => {
  if (requestedRole === 'owner') {
    throw new appError('You do not have permission to assign the owner role', 403);
  }

  if (actor.role === 'admin') {
    if (target.role === 'owner' || target.role === 'admin') {
      throw new appError('You do not have permission to modify this privileged user', 403);
    }
    if (requestedRole === 'admin') {
      throw new appError('You do not have permission to assign the admin role', 403);
    }
  }
  
  if (actor.role === 'owner') {
    if (target.id === actor.id) {
      throw new appError('Owner cannot perform destructive actions or role changes on self', 403);
    }
  }
};

export { ACCESS_TOKEN_TTL_SECONDS };