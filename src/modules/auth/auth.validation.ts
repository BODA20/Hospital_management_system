import { z } from 'zod';
import { passwordSchema } from '../users/users.validation';
import { normalizePhone } from '../../common/utils/phone';

export const signupSchema = z
  .object({
    full_name: z.string().trim().min(2).max(100),
    email: z.string().trim().toLowerCase().email(),
    password: passwordSchema,
    phone: z
      .string()
      .trim()
      .optional()
      .nullable()
      .transform((val, ctx) => {
        if (!val) return null;
        try {
          return normalizePhone(val);
        } catch (err: any) {
          ctx.addIssue({
            code: 'custom',
            message: err.message || 'Invalid phone number',
          });
          return z.NEVER;
        }
      }),
  })
  .strict();

export const loginSchema = z
  .object({
    email: z.string().trim().toLowerCase().email(),
    password: z.string().min(1, 'Password is required'),
  })
  .strict();

export const changePasswordSchema = z
  .object({
    current_password: z.string().min(1, 'Current password is required'),
    new_password: passwordSchema,
  })
  .strict();
export const forgotPasswordSchema = z
  .object({
    email: z.string().trim().toLowerCase().email(),
  })
  .strict();

export const resetPasswordSchema = z
  .object({
    password: passwordSchema,
  })
  .strict();

export const refreshSchema = z
  .object({
    refreshToken: z.string().min(1, 'Refresh token is required'),
  })
  .strict();

export const changeEmailSchema = z.object({
  body: z.object({
    newEmail: z.string().email(),
    currentPassword: z.string().min(1, 'Current password is required'),
  }),
});

export const verifyOtpSchema = z
  .object({
    email: z.string().trim().toLowerCase().email(),
    otp: z.string().trim().length(6, 'OTP must be 6 digits'),
  })
  .strict();

export const resendOtpSchema = z
  .object({
    email: z.string().trim().toLowerCase().email(),
  })
  .strict();

export type SignupDTO = z.infer<typeof signupSchema>;
export type LoginDTO = z.infer<typeof loginSchema>;
export type ChangePasswordDTO = z.infer<typeof changePasswordSchema>;
export type ForgotPasswordDTO = z.infer<typeof forgotPasswordSchema>;
export type RefreshDTO = z.infer<typeof refreshSchema>;
export type ResetPasswordDTO = z.infer<typeof resetPasswordSchema>;
export type ChangeEmailDTO = z.infer<typeof changeEmailSchema>['body'];
export type VerifyOtpDTO = z.infer<typeof verifyOtpSchema>;
export type ResendOtpDTO = z.infer<typeof resendOtpSchema>;
