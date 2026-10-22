import jwt from 'jsonwebtoken';
import { JwtPayload } from '../auth.types';

// Single source of truth for access tokens (replaces BOTH signToken() in
// auth.service and the old signAccessToken file). One expiry, everywhere.

export const ACCESS_TOKEN_EXPIRES_IN = '15m';

function requireSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET not defined');
  return secret;
}

export function signAccessToken(payload: { id: number; role: string }): string {
  return jwt.sign(payload, requireSecret(), {
    expiresIn: ACCESS_TOKEN_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });
}

export function verifyAccessToken(token: string): JwtPayload {
  return jwt.verify(token, requireSecret()) as JwtPayload;
}

/**
 * Seconds left before the token expires (0 if expired / undecodable).
 * Used by logout so the blacklist entry lives exactly as long as the token.
 */
export function getRemainingTtlSeconds(token: string): number {
  const decoded = jwt.decode(token) as { exp?: number } | null;
  if (!decoded?.exp) return 0;
  return Math.max(0, decoded.exp - Math.floor(Date.now() / 1000));
}