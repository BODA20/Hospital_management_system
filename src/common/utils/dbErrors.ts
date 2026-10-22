import { appError } from '../errors/AppError';

/**
 * Maps Postgres unique violations (code 23505) by constraint/detail to safe 409 appErrors:
 * - phone constraint -> 'Phone number already in use' (409)
 * - email constraint -> 'Email already in use' (409)
 * - other unique constraints -> 'Resource already exists' (409)
 * Never leaks raw database errors.
 */
export function handleUserDbError(err: any): never {
  if (err && typeof err === 'object' && (err.code === '23505' || (err as any).statusCode === 409)) {
    if ((err as any).statusCode === 409 && (err as any).message) {
      throw err;
    }
    const constraint = String(err.constraint || '').toLowerCase();
    const detail = String(err.detail || '').toLowerCase();

    if (constraint.includes('phone') || detail.includes('key (phone)') || detail.includes('(phone)=')) {
      throw new appError('Phone number already in use', 409);
    }
    if (constraint.includes('email') || detail.includes('key (email)') || detail.includes('(email)=')) {
      throw new appError('Email already in use', 409);
    }
    throw new appError('Conflict: value already in use', 409);
  }
  throw err;
}
