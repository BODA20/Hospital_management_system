import { normalizePhone } from '../../src/common/utils/phone';
import { signupSchema } from '../../src/modules/auth/auth.validation';
import * as authService from '../../src/modules/auth/services/auth.service';
import { mockedUsersRepo } from '../mocks/usersRepo.mock';
import { mockedPatientRepo } from '../mocks/patientsRepo.mock';
import { mockedSessionService } from '../mocks/authRepo.mock';
import { handleUserDbError } from '../../src/common/utils/dbErrors';
import { appError } from '../../src/common/errors/AppError';

process.env.JWT_SECRET = 'test_secret';

jest.mock('../../src/modules/users/repositories/user.repo', () => require('../mocks/usersRepo.mock').mockedUsersRepo);
jest.mock('../../src/modules/patients/repositories/patient.repository', () => require('../mocks/patientsRepo.mock').mockedPatientRepo);
jest.mock('../../src/modules/auth/services/session.service', () => require('../mocks/authRepo.mock').mockedSessionService);

jest.mock('../../src/common/utils/dnsValidator', () => ({
  hasValidMxRecord: jest.fn().mockResolvedValue(true),
  assertValidEmailDomain: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('../../src/modules/auth/services/otp.service', () => ({
  issueOtp: jest.fn().mockResolvedValue(undefined),
  verifyOTP: jest.fn().mockResolvedValue(undefined),
  resendOTP: jest.fn().mockResolvedValue(undefined),
}));

let mockTrxCallback: any = null;
jest.mock('../../src/config/db', () => {
  const mockTrx = Object.assign(
    jest.fn().mockReturnValue({
      where: jest.fn().mockReturnThis(),
      update: jest.fn().mockResolvedValue(1),
    }),
    {}
  );
  return {
    __esModule: true,
    default: Object.assign(
      jest.fn(),
      {
        transaction: jest.fn().mockImplementation(async (callback: Function) => callback(mockTrx)),
        fn: { now: jest.fn().mockReturnValue(new Date()) },
      }
    ),
  };
});

jest.mock('bcrypt', () => ({
  hash: jest.fn().mockResolvedValue('hashed_password_mock'),
  hashSync: jest.fn().mockReturnValue('dummy_hash_mock'),
  compare: jest.fn(),
}));

describe('PHONE NORMALIZATION & DUPLICATE PROTECTION (TASK 1)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedUsersRepo.findUserByEmail.mockResolvedValue(undefined);
    mockedPatientRepo.createBasePatient.mockResolvedValue({ id: 1, user_id: 1 } as any);
  });

  describe('normalizePhone unit tests', () => {
    it('normalizes Egyptian mobile numbers (01[0125]XXXXXXXX) to +20XXXXXXXXXX', () => {
      expect(normalizePhone('01001234567')).toBe('+201001234567');
      expect(normalizePhone('01112345678')).toBe('+201112345678');
      expect(normalizePhone('01223456789')).toBe('+201223456789');
      expect(normalizePhone('01551234567')).toBe('+201551234567');
    });

    it('treats 0100... and +20100... as the same normalized phone number', () => {
      const localFormat = normalizePhone('01001234567');
      const internationalFormat = normalizePhone('+201001234567');
      expect(localFormat).toBe('+201001234567');
      expect(internationalFormat).toBe('+201001234567');
      expect(localFormat).toBe(internationalFormat);
    });

    it('strips spaces, dashes, and parentheses', () => {
      expect(normalizePhone('010 0123 4567')).toBe('+201001234567');
      expect(normalizePhone('(010) 0123-4567')).toBe('+201001234567');
      expect(normalizePhone('+20 100-123-4567')).toBe('+201001234567');
    });

    it('converts leading 00 to +', () => {
      expect(normalizePhone('00201001234567')).toBe('+201001234567');
      expect(normalizePhone('0015551234567')).toBe('+15551234567');
    });

    it('throws appError 400 for invalid phone numbers', () => {
      expect(() => normalizePhone('12345')).toThrow(appError);
      expect(() => normalizePhone('invalid-phone')).toThrow(appError);
      expect(() => normalizePhone('abc')).toThrow(appError);
      expect(() => normalizePhone('')).toThrow(appError);
    });
  });

  describe('signup validation & duplicate handling', () => {
    it('rejects invalid phone in signup validation with 400', () => {
      const result = signupSchema.safeParse({
        full_name: 'Test Patient',
        email: 'test@example.com',
        password: 'Password123!',
        phone: 'invalid-phone-num',
      });
      expect(result.success).toBe(false);
    });

    it('transforms 0100... in signup schema to +20100...', () => {
      const result = signupSchema.safeParse({
        full_name: 'Test Patient',
        email: 'test@example.com',
        password: 'Password123!',
        phone: '01001234567',
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.phone).toBe('+201001234567');
      }
    });

    it('maps Postgres unique constraint violation on phone (code 23505) to 409 "Phone number already in use"', async () => {
      const pgPhoneError: any = new Error('duplicate key value violates unique constraint "users_phone_unique"');
      pgPhoneError.code = '23505';
      pgPhoneError.constraint = 'users_phone_unique';
      pgPhoneError.detail = 'Key (phone)=(+201001234567) already exists.';

      mockedUsersRepo.createUser.mockRejectedValue(pgPhoneError);

      await expect(
        authService.signup({
          full_name: 'Second User',
          email: 'second@example.com',
          password: 'Password123!',
          phone: '01001234567',
        }),
      ).rejects.toMatchObject({
        statusCode: 409,
        message: 'Phone number already in use',
      });
    });

    it('maps Postgres unique constraint violation on email (code 23505) to 409 "Email already in use"', async () => {
      const pgEmailError: any = new Error('duplicate key value violates unique constraint "users_email_unique"');
      pgEmailError.code = '23505';
      pgEmailError.constraint = 'users_email_unique';
      pgEmailError.detail = 'Key (email)=(second@example.com) already exists.';

      mockedUsersRepo.createUser.mockRejectedValue(pgEmailError);

      await expect(
        authService.signup({
          full_name: 'Second User',
          email: 'second@example.com',
          password: 'Password123!',
          phone: '+201001234567',
        }),
      ).rejects.toMatchObject({
        statusCode: 409,
        message: 'Email already in use',
      });
    });

    it('allows two users with NULL phone without conflict', async () => {
      mockedUsersRepo.createUser
        .mockResolvedValueOnce({
          id: 101,
          full_name: 'User One',
          email: 'user1@example.com',
          phone: null,
          role: 'patient',
          is_active: true,
          created_at: new Date(),
        } as any)
        .mockResolvedValueOnce({
          id: 102,
          full_name: 'User Two',
          email: 'user2@example.com',
          phone: null,
          role: 'patient',
          is_active: true,
          created_at: new Date(),
        } as any);

      const res1 = await authService.signup({
        full_name: 'User One',
        email: 'user1@example.com',
        password: 'Password123!',
        phone: null,
      });

      const res2 = await authService.signup({
        full_name: 'User Two',
        email: 'user2@example.com',
        password: 'Password123!',
        phone: null,
      });

      expect(res1.user.id).toBe(101);
      expect(res1.user.phone).toBeNull();
      expect(res2.user.id).toBe(102);
      expect(res2.user.phone).toBeNull();
    });
  });

  describe('cleanupAbandonedSignups worker (Requirement 5)', () => {
    it('defines 24 hours as constant age and exports cleanup job', async () => {
      const { UNVERIFIED_ACCOUNT_MAX_AGE_HOURS, cleanupAbandonedSignups } = await import(
        '../../src/jobs/unverifiedCleanupWorker'
      );
      expect(UNVERIFIED_ACCOUNT_MAX_AGE_HOURS).toBe(24);
      expect(typeof cleanupAbandonedSignups).toBe('function');
    });
  });
});
