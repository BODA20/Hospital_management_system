import { appError } from '../errors/AppError';

/**
 * Normalizes phone numbers to standard E.164-like format:
 * 1. Strips spaces, dashes, parentheses.
 * 2. Converts a leading 00 to +.
 * 3. Converts Egyptian mobile numbers (01[0125]XXXXXXXX) to +20XXXXXXXXXX.
 * 4. Validates the result against /^\+\d{8,15}$/; otherwise throws appError('Invalid phone number', 400).
 */
export function normalizePhone(raw: string): string {
  if (typeof raw !== 'string') {
    throw new appError('Invalid phone number', 400);
  }

  // 1. Strip spaces, dashes, parentheses
  let cleaned = raw.replace(/[\s\-\(\)]/g, '');

  // 2. Convert a leading 00 to +
  if (cleaned.startsWith('00')) {
    cleaned = '+' + cleaned.slice(2);
  }

  // 3. Convert Egyptian mobile numbers (01[0125]XXXXXXXX) to +20XXXXXXXXXX
  // Egyptian mobile: 01 followed by 0, 1, 2, or 5, followed by 8 digits (11 digits total)
  if (/^01[0125]\d{8}$/.test(cleaned)) {
    cleaned = '+20' + cleaned.slice(1);
  }

  // 4. Validate with /^\+\d{8,15}$/
  if (!/^\+\d{8,15}$/.test(cleaned)) {
    throw new appError('Invalid phone number', 400);
  }

  return cleaned;
}
