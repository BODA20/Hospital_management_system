import { z } from 'zod';

export const ALLOWED_STAFF_REQUEST_ROLES = ['doctor', 'nurse', 'receptionist'] as const;

export const createStaffRequestBodySchema = z.object({
  role: z.enum(ALLOWED_STAFF_REQUEST_ROLES, {
    message: 'Invalid role selected. Allowed roles: doctor, nurse, receptionist',
  }),
});

export const staffIdParamSchema = z.object({
  id: z.string().regex(/^\d+$/, 'ID must be a number').transform(Number),
});

export const approveRejectParamsSchema = z.object({
  id: z.string().regex(/^\d+$/, 'ID must be a valid number').transform(Number),
});

export const approveRejectBodySchema = z.object({
  reason: z
    .string()
    .min(5, 'Reason must be at least 5 characters long')
    .optional(),
});
