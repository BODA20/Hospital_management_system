import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  // Update users_role_check constraint to include 'owner'
  await knex.raw(`
    ALTER TABLE users
      DROP CONSTRAINT IF EXISTS users_role_check
  `);

  await knex.raw(`
    ALTER TABLE users
      ADD CONSTRAINT users_role_check
      CHECK (role IN ('owner', 'admin', 'doctor', 'nurse', 'patient', 'receptionist'))
  `);

  // Update security_logs_action_type_check
  await knex.raw(`
    ALTER TABLE security_logs
      DROP CONSTRAINT IF EXISTS security_logs_action_type_check
  `);

  const allTypes = [
    'LOGIN_SUCCESS', 'LOGIN_FAILED', 'LOGOUT', 'PASSWORD_CHANGE',
    'USER_BANNED', 'USER_UNBANNED', 'ROLE_CHANGED', 'LEAVE_REQUEST_SUBMITTED',
    'REQUEST_APPROVED', 'REQUEST_REJECTED', 'ACCOUNT_CREATED', 'APPOINTMENT_BOOKED',
    'DEPARTMENT_CREATED', 'DEPARTMENT_DELETED', 'STAFF_ASSIGNED_TO_DEPARTMENT',
    'ASSIGN_STAFF_DEPARTMENT', 'STAFF_APPLICATION_SUBMITTED', 'STAFF_REQUEST_APPROVED',
    'STAFF_REQUEST_REJECTED', 'USER_DEACTIVATED', 'USER_PROFILE_UPDATED',
    'NURSE_CREATED', 'NURSE_UPDATED', 'NURSE_DELETED', 'DOCTOR_UPDATED',
    'PATIENT_CREATED', 'PATIENT_DELETED', 'VISIT_CREATED', 'VISIT_DELETED',
    'PAYMENT_PROCESSED', 'APPOINTMENT_STATUS_UPDATED', 'STAFF_CREATED', 'STAFF_DELETED', 'STAFF_UPDATED',
    'WALKIN_PATIENT_REGISTERED', 'WALKIN_APPOINTMENT_BOOKED',
    // New action types:
    'USER_BLOCKED', 'USER_UNBLOCKED', 'USER_DELETED', 'USER_RESTORED',
    'ADMIN_CREATED', 'ADMIN_BLOCKED', 'ADMIN_UNBLOCKED', 'ADMIN_DELETED', 'ADMIN_DEMOTED',
    'APPOINTMENT_CANCELLED'
  ];
  
  const arrayLiteral = allTypes.map((t: string) => `'${t}'::text`).join(', ');

  await knex.raw(`
    ALTER TABLE security_logs
      ADD CONSTRAINT security_logs_action_type_check
      CHECK (action_type = ANY (ARRAY[${arrayLiteral}]))
  `);
}

export async function down(knex: Knex): Promise<void> {
  // Restore original users_role_check constraint (without owner)
  await knex.raw(`
    ALTER TABLE users
      DROP CONSTRAINT IF EXISTS users_role_check
  `);

  await knex.raw(`
    ALTER TABLE users
      ADD CONSTRAINT users_role_check
      CHECK (role IN ('admin', 'doctor', 'nurse', 'patient', 'receptionist'))
  `);

  // Restore original security_logs constraint (without the new action types)
  await knex.raw(`
    ALTER TABLE security_logs
      DROP CONSTRAINT IF EXISTS security_logs_action_type_check
  `);

  const originalTypes = [
    'LOGIN_SUCCESS', 'LOGIN_FAILED', 'LOGOUT', 'PASSWORD_CHANGE',
    'USER_BANNED', 'USER_UNBANNED', 'ROLE_CHANGED', 'LEAVE_REQUEST_SUBMITTED',
    'REQUEST_APPROVED', 'REQUEST_REJECTED', 'ACCOUNT_CREATED', 'APPOINTMENT_BOOKED',
    'DEPARTMENT_CREATED', 'DEPARTMENT_DELETED', 'STAFF_ASSIGNED_TO_DEPARTMENT',
    'ASSIGN_STAFF_DEPARTMENT', 'STAFF_APPLICATION_SUBMITTED', 'STAFF_REQUEST_APPROVED',
    'STAFF_REQUEST_REJECTED', 'USER_DEACTIVATED', 'USER_PROFILE_UPDATED',
    'NURSE_CREATED', 'NURSE_UPDATED', 'NURSE_DELETED', 'DOCTOR_UPDATED',
    'PATIENT_CREATED', 'PATIENT_DELETED', 'VISIT_CREATED', 'VISIT_DELETED',
    'PAYMENT_PROCESSED', 'APPOINTMENT_STATUS_UPDATED', 'STAFF_CREATED', 'STAFF_DELETED', 'STAFF_UPDATED',
    'WALKIN_PATIENT_REGISTERED', 'WALKIN_APPOINTMENT_BOOKED'
  ];
  const arrayLiteral = originalTypes.map((t: string) => `'${t}'::text`).join(', ');

  await knex.raw(`
    ALTER TABLE security_logs
      ADD CONSTRAINT security_logs_action_type_check
      CHECK (action_type = ANY (ARRAY[${arrayLiteral}]))
  `);
}
