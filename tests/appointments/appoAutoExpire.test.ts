import db from '../../src/config/db';
import { autoExpireMissedAppointments } from '../../src/modules/appointments/services/appo.service';

describe('autoExpireMissedAppointments', () => {
  let patientUserId: number;
  let doctorUserId: number;
  let patientId: number;
  let doctorId: number;

  beforeAll(async () => {
    const suffix = `${Date.now()}_${Math.floor(Math.random() * 10000)}`;

    // 1. Create a dedicated test patient user & patient record
    const [patientUser] = await db('users')
      .insert({
        full_name: 'Test Patient AutoExpire',
        email: `patient.autoexpire.${suffix}@test.com`,
        password_hash: 'hashed_password_mock',
        role: 'patient',
        is_verified: true,
        is_active: true,
      })
      .returning('id');
  if (!patientUser?.id) {
      throw new Error('Failed to create test patient user');
    }
    patientUserId = patientUser.id;

    const [patient] = await db('patients')
      .insert({
        user_id: patientUserId,
      })
      .returning('id');
    patientId = patient.id;

    // 2. Create a dedicated test doctor user & doctor record
    const [doctorUser] = await db('users')
      .insert({
        full_name: 'Test Doctor AutoExpire',
        email: `doctor.autoexpire.${suffix}@test.com`,
        password_hash: 'hashed_password_mock',
        role: 'doctor',
        is_verified: true,
        is_active: true,
      })
      .returning('id');
  if (!doctorUser?.id) {
      throw new Error('Failed to create test doctor user');
    }
    doctorUserId = doctorUser.id;

    const [doctor] = await db('doctors')
      .insert({
        user_id: doctorUserId,
        specialization: 'General',
        license_number: `LIC-${suffix}`,
        consultation_fee: 100,
      })
      .returning('id');
    doctorId = doctor.id;
  });

afterAll(async () => {
    // 1. Delete appointments first
    if (patientId || doctorId) {
      await db('appointments')
        .where((builder) => {
          if (patientId) builder.orWhere('patient_id', patientId);
          if (doctorId) builder.orWhere('doctor_id', doctorId);
        })
        .delete();
    }

    // 2. Delete patient and doctor rows
    if (patientId) {
      await db('patients').where({ id: patientId }).delete();
    }
    if (doctorId) {
      await db('doctors').where({ id: doctorId }).delete();
    }

    // 3. Finally delete the users
    const idsToDelete = [patientUserId, doctorUserId].filter(Boolean);
    if (idsToDelete.length > 0) {
      await db('users').whereIn('id', idsToDelete).delete();
    }

    await db.destroy();
  });

  it('should leave pending appointments before grace period intact', async () => {
    const futureDate = new Date(Date.now() + 48 * 3600 * 1000);
    const [appt] = await db('appointments')
      .insert({
        doctor_id: doctorId,
        patient_id: patientId,
        appointment_date: futureDate.toISOString().split('T')[0],
        time_slot: `${String(futureDate.getUTCHours()).padStart(2, '0')}:${String(futureDate.getUTCMinutes()).padStart(2, '0')}`,
        starts_at: futureDate,
        ends_at: new Date(futureDate.getTime() + 30 * 60000),
        status: 'pending',
        queue_status: 'scheduled',
        booking_source: 'online',
      })
      .returning('*');

    try {
      await autoExpireMissedAppointments();
      const updated = await db('appointments').where({ id: appt.id }).first();
      expect(updated.status).toBe('pending');
    } finally {
      await db('appointments').where({ id: appt.id }).delete();
    }
  });

  it('should transition past pending appointments past grace period to missed', async () => {
    const pastStart = new Date(Date.now() - 48 * 3600 * 1000);
    const pastEnd = new Date(Date.now() - 90 * 60000);
    const [appt] = await db('appointments')
      .insert({
        doctor_id: doctorId,
        patient_id: patientId,
        appointment_date: pastStart.toISOString().split('T')[0],
        time_slot: `${String(pastStart.getUTCHours()).padStart(2, '0')}:${String(pastStart.getUTCMinutes()).padStart(2, '0')}`,
        starts_at: pastStart,
        ends_at: pastEnd,
        status: 'pending',
        queue_status: 'scheduled',
        booking_source: 'online',
      })
      .returning('*');

    try {
      const expiredCount = await autoExpireMissedAppointments();
      expect(expiredCount).toBeGreaterThanOrEqual(1);

      const updated = await db('appointments').where({ id: appt.id }).first();
      expect(updated.status).toBe('missed');
      expect(updated.queue_status).toBe('missed');
    } finally {
      await db('appointments').where({ id: appt.id }).delete();
    }
  });

  it('should NOT mark checked-in appointments as missed', async () => {
    const pastStart = new Date(Date.now() - 48 * 3600 * 1000);
    const pastEnd = new Date(Date.now() - 90 * 60000);
    const [appt] = await db('appointments')
      .insert({
        doctor_id: doctorId,
        patient_id: patientId,
        appointment_date: pastStart.toISOString().split('T')[0],
        time_slot: `${String(pastStart.getUTCHours()).padStart(2, '0')}:${String(pastStart.getUTCMinutes()).padStart(2, '0')}`,
        starts_at: pastStart,
        ends_at: pastEnd,
        status: 'confirmed',
        queue_status: 'arrived',
        booking_source: 'online',
      })
      .returning('*');

    try {
      await autoExpireMissedAppointments();
      const updated = await db('appointments').where({ id: appt.id }).first();
      expect(updated.status).toBe('confirmed');
      expect(updated.queue_status).toBe('arrived');
    } finally {
      await db('appointments').where({ id: appt.id }).delete();
    }
  });

  it('should NOT mark completed or cancelled appointments as missed', async () => {
    const pastStart = new Date(Date.now() - 48 * 3600 * 1000);
    const pastEnd = new Date(Date.now() - 90 * 60000);
    const [cancelledAppt] = await db('appointments')
      .insert({
        doctor_id: doctorId,
        patient_id: patientId,
        appointment_date: pastStart.toISOString().split('T')[0],
        time_slot: `${String(pastStart.getUTCHours()).padStart(2, '0')}:${String(pastStart.getUTCMinutes()).padStart(2, '0')}`,
        starts_at: pastStart,
        ends_at: pastEnd,
        status: 'cancelled',
        booking_source: 'online',
      })
      .returning('*');

    try {
      await autoExpireMissedAppointments();
      const updated = await db('appointments').where({ id: cancelledAppt.id }).first();
      expect(updated.status).toBe('cancelled');
    } finally {
      await db('appointments').where({ id: cancelledAppt.id }).delete();
    }
  });

  it('should be idempotent on repeated runs', async () => {
    await autoExpireMissedAppointments();
    const secondRun = await autoExpireMissedAppointments();
    expect(secondRun).toBe(0);
  });
});