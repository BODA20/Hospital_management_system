import crypto from 'crypto';
import * as appointmentsRepo from '../repositories/appo.repo';
import * as doctorsRepo from '../../doctors/repositories/doctor.repo';
import * as patientRepo from '../../patients/repositories/patient.repository';
import { appError } from '../../../common/errors/AppError';
import { Email, getAppointmentActionSecret } from '../../../common/utils/email';
import logger from '../../../common/utils/logger';
import db from '../../../config/db';

// ─── Auto-Expire: Bulk-update past pending appointments → 'missed' ────────────
/**
 * Sets status = 'missed' for all appointments whose scheduled datetime is in
 * the past and whose current status is still 'pending' (never confirmed/acted on).
 * Optionally scoped to a single patient or doctor to keep the query cheap.
 */
export const autoExpireMissedAppointments = async (scope?: {
  patient_id?: number;
  doctor_id?: number;
}): Promise<number> => {
  const query = db('appointments')
    .whereIn('status', ['pending', 'scheduled', 'confirmed'])
    .andWhere(function () {
      this.whereNull('queue_status')
        .orWhereIn('queue_status', ['scheduled', 'ready_for_vitals']);
    })
    .andWhere(function () {
      this.whereRaw("appointment_date < (NOW() AT TIME ZONE 'Africa/Cairo')::date")
        .orWhereRaw("(appointment_date::text || ' ' || COALESCE(NULLIF(BTRIM(SPLIT_PART(time_slot, '-', 1)), ''), '00:00'))::timestamp < (NOW() AT TIME ZONE 'Africa/Cairo' - interval '30 minutes')");
    });

  // Apply scope filters BEFORE .update() so they are included in the WHERE clause
  if (scope?.patient_id) query.where('patient_id', scope.patient_id);
  if (scope?.doctor_id)  query.where('doctor_id',  scope.doctor_id);

  console.log('[AutoExpire] Running missed-appointment sweep', scope ?? '(global)');

  const count = await query.update({ status: 'missed', queue_status: 'missed', updated_at: db.fn.now() });

  if (count > 0) {
    const msg = `[AutoExpire] ✅ Marked ${count} appointment(s) as 'missed'`;
    logger.info(msg);
    console.log(msg);
  } else {
    // console.log('[AutoExpire] No stale pending appointments found.');
  }
  return count;
};



// Helper: Calculate starts_at & ends_at from appointment_date (YYYY-MM-DD) and time_slot (HH:mm - HH:mm)
function parseSlotToDates(appointmentDate: string, timeSlot: string) {
  const [startStr] = timeSlot.split('-').map((s) => s.trim());
  const [hours, minutes] = startStr.split(':').map(Number);
  
  const padH = String(hours).padStart(2, '0');
  const padM = String(minutes).padStart(2, '0');
  const localIso = `${appointmentDate}T${padH}:${padM}:00`;
  const startsAt = new Date(localIso);
  const endsAt = new Date(startsAt.getTime() + 30 * 60_000);
  
  return { startsAt, endsAt };
}

// ─── Create Appointment ────────────────────────────────────────────────────────
export const createAppointment = async (user: any, body: any) => {
  if (typeof user === 'number') {
    user = { id: user, role: 'patient' };
  }
  const { doctor_id, department_id, reason, notes } = body;
  let { patient_id, appointment_date, time_slot, starts_at } = body;

  // 1. Resolve Patient ID
  if (user.role === 'patient') {
    const patient = await patientRepo.findByUserId(user.id);
    if (!patient) {
      throw new appError(
        'Patient profile not found. Please complete your registration profile.',
        404,
      );
    }
    patient_id = patient.id;
  } else if (!patient_id) {
    throw new appError('patient_id is required when booking as staff/admin', 400);
  }

  // 2. Resolve Doctor
  const doctor = await doctorsRepo.findById(doctor_id);
  if (!doctor) {
    throw new appError('Doctor not found', 404);
  }
  if (doctor.is_available === false) {
    throw new appError('This doctor is currently not available for bookings.', 400);
  }

  // 3. Normalize Date & Time Slot
  let computedStartsAt: Date;
  let computedEndsAt: Date;

  if (appointment_date && time_slot) {
    const parsed = parseSlotToDates(appointment_date, time_slot);
    computedStartsAt = parsed.startsAt;
    computedEndsAt = parsed.endsAt;
  } else if (starts_at) {
    const cleanIso = String(starts_at).replace('Z', '').split('.')[0];
    computedStartsAt = new Date(cleanIso);
    computedEndsAt = new Date(computedStartsAt.getTime() + 30 * 60_000);
    const dateParts = cleanIso.split('T');
    appointment_date = dateParts[0];
    const timeParts = (dateParts[1] || '09:00:00').split(':');
    const startH = timeParts[0].padStart(2, '0');
    const startM = timeParts[1].padStart(2, '0');
    // Always store just the start time "HH:mm" (consistent with walk-in format)
    time_slot = `${startH}:${startM}`;
  } else {
    throw new appError('Must provide either appointment_date & time_slot or starts_at', 400);
  }

  if (computedStartsAt <= new Date()) {
    throw new appError('Appointment must be scheduled for a future date and time', 400);
  }

  // 4-6. CONCURRENCY GUARD & CREATE: Wrap availability check + insert in a transaction
  const deptId = department_id ?? doctor.department_id ?? null;
  time_slot = time_slot ? time_slot.split('-')[0].trim().slice(0, 5) : time_slot;
  const initialStatus = user.role === 'patient' ? 'pending' : 'confirmed';

  const created = await db.transaction(async (trx) => {
    const isAvailable = await appointmentsRepo.checkAvailability(
      doctor_id,
      computedStartsAt,
      appointment_date,
      time_slot,
      undefined,
      trx,
    );
    if (!isAvailable) {
      throw new appError(
        'Double Booking Conflict: This doctor already has an active appointment at the selected date and time slot.',
        409,
      );
    }

    return appointmentsRepo.createAppointment(
      {
        patient_id,
        doctor_id,
        department_id: deptId,
        appointment_date,
        time_slot,
        starts_at: computedStartsAt,
        ends_at: computedEndsAt,
        status: initialStatus,
        booking_source: user?.role === 'patient' ? 'online' : (body.booking_source || 'online'),
        reason: reason || null,
        notes: notes || null,
      },
      trx,
    );
  });

  const fullRecord = await appointmentsRepo.findById(created.id);

  // 7. REQ 1: Booking Confirmation Email ONLY for confirmed appointments (staff or paid)
  if (initialStatus === 'confirmed') {
    setImmediate(async () => {
      try {
        const patientUser = await db('patients as p')
          .join('users as u', 'p.user_id', 'u.id')
          .where('p.id', patient_id)
          .select('u.email', 'u.full_name')
          .first();

        if (patientUser?.email && created.booking_source !== 'walk_in') {
          const doctorName = fullRecord?.doctor_name || doctor?.user?.full_name || 'Doctor';
          const deptName = fullRecord?.department_name || null;
          const mailer = new Email(
            { email: patientUser.email, name: patientUser.full_name },
            process.env.FRONTEND_URL || 'http://localhost:3000',
          );
          await mailer.sendBookingConfirmation({
            appointmentId: created.id,
            doctorName,
            department: deptName,
            appointmentDate: appointment_date,
            timeSlot: time_slot,
            reason: reason || null,
            bookingSource: created.booking_source,
          });
          logger.info(`[AppointmentService] Booking confirmation email sent to ${patientUser.email} for appointment #${created.id}`);
        }
        
        // REQ: Notifications
        const notificationService = await import('../../notifications/services/notification.service');
        const patientName = patientUser?.full_name || 'Patient';
        const doctorName = fullRecord?.doctor_name || doctor?.user?.full_name || 'Doctor';
        const timeStr = computedStartsAt.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
        
        // To Reception
        await notificationService.createNotificationForRole('receptionist', {
          type: 'new_appointment',
          title: 'New Appointment',
          message: `${patientName} booked an appointment with ${doctorName} for ${appointment_date} at ${timeStr}.`,
          entity_type: 'appointment',
          entity_id: created.id,
        });

        // To Doctor
        if (doctor?.user_id) {
          await notificationService.createNotification({
            user_id: doctor.user_id,
            type: 'upcoming_appointment',
            title: 'New Appointment Booked',
            message: `${patientName} has an appointment with you on ${appointment_date} at ${timeStr}.`,
            entity_type: 'appointment',
            entity_id: created.id,
          });
        }
        
        // To Nurse (Notify nurses in the same department as the doctor)
        if (deptId) {
          const db = (await import('../../../config/db')).default;
          const nurses = await db('nurses').where({ department_id: deptId });
          for (const nurse of nurses) {
            await notificationService.createNotification({
              user_id: nurse.user_id,
              type: 'upcoming_patient',
              title: 'Upcoming Patient',
              message: `${patientName} has an appointment on ${appointment_date} at ${timeStr}.`,
              entity_type: 'appointment',
              entity_id: created.id,
            });
          }
        }
      } catch (mailErr: any) {
        logger.error(`[AppointmentService] Failed to send booking confirmation or notifications for appointment #${created.id}: ${mailErr.message}`);
      }
    });
  }

  return fullRecord;
};

// ─── Get My Appointments (Patient) ────────────────────────────────────────────
export const getMyAppointments = async (userId: number) => {
  const patient = await patientRepo.findByUserId(userId);
  if (!patient) return [];

  // Auto-expire any past-pending appointments for this patient before returning
  await autoExpireMissedAppointments({ patient_id: patient.id });

  return appointmentsRepo.getByPatient(patient.id);
};

// ─── Get Doctor Appointments (Doctor) ─────────────────────────────────────────
export const getDoctorAppointments = async (userId: number) => {
  const doctor = await doctorsRepo.findByUserId(userId);
  if (!doctor) throw new appError('Doctor profile not found', 404);

  return appointmentsRepo.getByDoctor(doctor.id);
};

// ─── Get All Appointments (Admin Global) ──────────────────────────────────────
export const getAllAppointments = async (filters: any) => {
  // Auto-expire globally before building the admin list
  await autoExpireMissedAppointments();

  const appointments = await appointmentsRepo.getAllAppointments(filters);
  const now = new Date();

  return appointments.map((a: any) => {
    let isPastDate = false;
    if (a.starts_at) {
      isPastDate = new Date(a.starts_at).getTime() < now.getTime();
    } else if (a.appointment_date) {
      const dateOnly = String(a.appointment_date).includes('T') ? String(a.appointment_date).split('T')[0] : String(a.appointment_date);
      const slotStart = a.time_slot ? a.time_slot.split('-')[0].trim() : '23:59';
      const formattedSlot = slotStart.length === 5 ? `${slotStart}:00` : slotStart;
      const apptDateTime = new Date(`${dateOnly}T${formattedSlot}`);
      isPastDate = !isNaN(apptDateTime.getTime()) && apptDateTime.getTime() < now.getTime();
    }

    if (isPastDate && a.status !== 'completed' && a.status !== 'cancelled') {
      return { ...a, status: 'missed' };
    }

    return a;
  });
};

// ─── Get Doctor Daily Schedule ─────────────────────────────────────────────────
export const getDoctorDailySchedule = async (userId: number) => {
  const doctor = await doctorsRepo.findByUserId(userId);
  if (!doctor) throw new appError('Doctor profile not found', 404);

  // All date logic now lives inside the SQL query (Africa/Cairo timezone).
  const rawAppointments = await appointmentsRepo.getDoctorDailySchedule(doctor.id);
  const appointments = rawAppointments.map((a: any) => {
    const hasContact = a.patient_phone || a.phone || a.patient_email || a.email;
    if (!hasContact) {
      return { ...a, _warning: 'no contact info provided' };
    }
    return a;
  });

  const now = new Date();
  const remaining = appointments.filter(
    (a: any) => new Date(a.starts_at) >= now && ['pending', 'scheduled', 'confirmed'].includes(a.status),
  ).length;
  const completed = appointments.filter(
    (a: any) => a.status === 'completed',
  ).length;

  // Report the Cairo local date so the UI date label is correct.
  const cairoDateStr = new Date()
    .toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' }); // YYYY-MM-DD

  return {
    date: cairoDateStr,
    total: appointments.length,
    remaining,
    completed,
    appointments,
  };
};

// ─── Update Appointment Status ─────────────────────────────────────────────────
export const updateStatus = async (
  appointmentId: number,
  status: string,
  user: any,
  notes?: string | null,
) => {
  const appointment = await appointmentsRepo.findById(appointmentId);
  if (!appointment) {
    throw new appError('Appointment not found', 404);
  }

  // 1. Patient Access & State Machine Rules
  if (user.role?.toLowerCase() === 'patient') {
    const patient = await patientRepo.findByUserId(user.id);
    const resolvedPatientId = patient ? patient.id : user.id;

    if (appointment.patient_id !== resolvedPatientId && appointment.patient_id !== user.id) {
      throw new appError('You are not authorized to update this appointment', 403);
    }
    if (status !== 'cancelled') {
      throw new appError('Patients can only cancel their appointments', 403);
    }

    let apptStartTime: Date;
    if (appointment.starts_at) {
      apptStartTime = new Date(appointment.starts_at);
    } else if (appointment.appointment_date && appointment.time_slot) {
      const dateStr = typeof appointment.appointment_date === 'string'
        ? appointment.appointment_date.split('T')[0]
        : new Date(appointment.appointment_date).toISOString().split('T')[0];
      const startTimeStr = appointment.time_slot.split('-')[0].trim();
      apptStartTime = new Date(`${dateStr}T${startTimeStr}:00`);
    } else {
      apptStartTime = new Date(appointment.starts_at || appointment.created_at);
    }

    const diffMs = apptStartTime.getTime() - Date.now();
    const fiveHoursMs = 5 * 60 * 60 * 1000;

    if (diffMs < fiveHoursMs) {
      throw new appError(
        'Cancellation Window Expired: Appointments can only be cancelled up to 5 hours prior to the scheduled time.',
        400
      );
    }
  }

  // 2. Doctor Access Rules
  if (user.role === 'doctor' || (!user.role && user.id)) {
    const doctor = await doctorsRepo.findByUserId(user.id);
    if (doctor && appointment.doctor_id !== doctor.id) {
      throw new appError('You are not authorized to update this appointment', 403);
    }
    if (user.role === 'doctor' && !['confirmed', 'completed', 'cancelled'].includes(status)) {
      throw new appError('Doctors can only set status to confirmed, completed, or cancelled', 403);
    }
  }

  // 3. State Machine Guard (No re-opening completed/cancelled appointments)
  if (
    ['completed', 'cancelled'].includes(appointment.status) &&
    ['pending', 'scheduled', 'confirmed'].includes(status)
  ) {
    throw new appError(
      `Cannot move a '${appointment.status}' appointment back to '${status}'`,
      422,
    );
  }

  const [updated] = await appointmentsRepo.updateStatus(appointmentId, status, notes);
  return appointmentsRepo.findById(updated.id);
};

// ─── Reschedule Appointment (Admin / Staff) ─────────────────────────────────
export const rescheduleAppointment = async (
  appointmentId: number,
  user: any,
  body: any,
) => {
  const appointment = await appointmentsRepo.findById(appointmentId);
  if (!appointment) {
    throw new appError('Appointment not found', 404);
  }

  if (user?.role === 'doctor') {
    const doctor = await doctorsRepo.findByUserId(user.id);
    if (!doctor || appointment.doctor_id !== doctor.id) {
      throw new appError('You are not authorized to reschedule this appointment', 403);
    }
  }

  if (['completed', 'cancelled'].includes(appointment.status)) {
    throw new appError(`Cannot reschedule a ${appointment.status} appointment.`, 422);
  }

  const doctorId = body.doctor_id || appointment.doctor_id;
  const apptDate = body.appointment_date || appointment.appointment_date;
  const timeSlot = body.time_slot || appointment.time_slot;

  let computedStartsAt: Date;
  let computedEndsAt: Date;

  if (body.starts_at) {
    computedStartsAt = new Date(body.starts_at);
    computedEndsAt = new Date(computedStartsAt.getTime() + 30 * 60_000);
  } else if (apptDate && timeSlot) {
    const parsed = parseSlotToDates(apptDate, timeSlot);
    computedStartsAt = parsed.startsAt;
    computedEndsAt = parsed.endsAt;
  } else {
    throw new appError('Must provide date and time slot to reschedule.', 400);
  }

  const isAvailable = await appointmentsRepo.checkAvailability(
    doctorId,
    computedStartsAt,
    apptDate,
    timeSlot,
    appointmentId,
  );
  if (!isAvailable) {
    throw new appError('Double Booking Conflict: Selected doctor is unavailable at that time.', 409);
  }

  await appointmentsRepo.reschedule(appointmentId, {
    doctor_id: doctorId,
    appointment_date: apptDate,
    time_slot: timeSlot,
    starts_at: computedStartsAt,
    ends_at: computedEndsAt,
    reason: body.reason || appointment.reason,
  });

  return appointmentsRepo.findById(appointmentId);
};

async function assertPatientOrTokenCanActOnAppointment(
  appointment: any,
  user?: any,
  actionToken?: string,
): Promise<void> {
  if (actionToken) {
    const verifiedId = verifyAndExtractAppointmentToken(actionToken, appointment.id);
    if (!verifiedId || verifiedId !== appointment.id) {
      throw new appError('Invalid or expired appointment action token', 403);
    }
    return;
  }

  const role = user?.role?.toLowerCase();
  if (role === 'admin' || role === 'owner') {
    return;
  }

  if (role === 'patient') {
    const patient = await patientRepo.findByUserId(user.id);
    if (patient && patient.id === appointment.patient_id) {
      return;
    }
  }

  throw new appError('You are not authorized to modify this appointment', 403);
}

// ─── REQ 3: Set Attendance Status (email CTA – Confirm button) ────────────────
export const setAttendanceStatus = async (
  appointmentId: number,
  attendanceStatus: 'confirmed_by_patient' | 'cancelled_by_patient',
  user?: any,
  actionToken?: string,
) => {
  const appointment = await appointmentsRepo.findById(appointmentId);
  if (!appointment) {
    throw new appError('Appointment not found', 404);
  }

  await assertPatientOrTokenCanActOnAppointment(appointment, user, actionToken);

  if (['completed', 'cancelled'].includes(appointment.status)) {
    // Already in a terminal state – silently succeed so email link doesn't error
    return appointment;
  }
  await db('appointments')
    .where({ id: appointmentId })
    .update({ attendance_status: attendanceStatus, updated_at: db.fn.now() });
  return appointmentsRepo.findById(appointmentId);
};

// ─── REQ 3: Cancel Appointment by Patient (email CTA – Cancel button) ─────────
export const cancelByPatientEmail = async (
  appointmentId: number,
  user?: any,
  actionToken?: string,
) => {
  const appointment = await appointmentsRepo.findById(appointmentId);
  if (!appointment) {
    throw new appError('Appointment not found', 404);
  }

  await assertPatientOrTokenCanActOnAppointment(appointment, user, actionToken);

  if (['completed', 'cancelled'].includes(appointment.status)) {
    return appointment;
  }
  await db('appointments')
    .where({ id: appointmentId })
    .update({ status: 'cancelled', attendance_status: 'cancelled_by_patient', updated_at: db.fn.now() });
  logger.info(`[AppointmentService] Appointment #${appointmentId} cancelled by patient via email CTA`);
  return appointmentsRepo.findById(appointmentId);
};

// ─── Complete Appointment Service Action ─────────────────────────────────────
export const completeAppointment = async (appointmentId: number, user: any) => {
  const appointment = await appointmentsRepo.findById(appointmentId);
  if (!appointment) {
    throw new appError('Appointment not found', 404);
  }

  if (user?.role === 'doctor') {
    const doctor = await doctorsRepo.findByUserId(user.id);
    if (!doctor || appointment.doctor_id !== doctor.id) {
      throw new appError('You are not authorized to complete this appointment', 403);
    }
  }

  // State machine guard: if already completed, return the current record
  // instead of erroring or re-running the completion flow (prevents duplicate billing).
  if (appointment.status === 'completed') {
    return appointment;
  }

  await appointmentsRepo.updateStatus(appointmentId, 'completed');

  // If associated visit exists and is NOT already completed, complete it too.
  // Guarding here prevents duplicate billing invoice creation (root cause of the 500).
  const visit = await db('visits').where({ appointment_id: appointmentId }).first();
  if (visit && visit.status !== 'completed') {
    const visitService = await import('../../visits/services/visit.service');
    await visitService.completeVisit(visit.id, user);
  }

  return appointmentsRepo.findById(appointmentId);
};

export const checkInAppointment = async (appointmentId: number, user: any) => {
  const appointment = await appointmentsRepo.findById(appointmentId);
  if (!appointment) {
    throw new appError('Appointment not found', 404);
  }

  // Idempotency: if already checked in or further along, return without error
  if (['checked_in', 'in_progress', 'with_nurse', 'in_consultation', 'completed'].includes(appointment.status)) {
    return appointment;
  }

  // Validate state
  if (['cancelled', 'missed', 'no_show'].includes(appointment.status)) {
    throw new appError(`Cannot check in a ${appointment.status} appointment.`, 422);
  }

  // Check in
  await appointmentsRepo.updateStatus(appointmentId, 'checked_in');
  
  // Also update queue_status if needed
  await db('appointments')
    .where({ id: appointmentId })
    .update({ queue_status: 'ready_for_vitals', updated_at: db.fn.now() });

  const updatedAppt = await appointmentsRepo.findById(appointmentId);

  // Send Notifications
  setImmediate(async () => {
    try {
      const notificationService = await import('../../notifications/services/notification.service');
      const patientName = updatedAppt?.patient_name || 'Patient';
      const doctorName = updatedAppt?.doctor_name || 'Doctor';
      const timeStr = updatedAppt?.starts_at 
        ? new Date(updatedAppt.starts_at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
        : 'scheduled time';

      // To Nurse (In the same department)
      if (updatedAppt?.department_id) {
        const nurses = await db('nurses').where({ department_id: updatedAppt.department_id });
        for (const nurse of nurses) {
          await notificationService.createNotification({
            user_id: nurse.user_id,
            type: 'patient_arrived',
            title: 'Patient Arrived',
            message: `${patientName} has arrived for the appointment with ${doctorName} at ${timeStr} and is waiting for vitals.`,
            entity_type: 'appointment',
            entity_id: appointmentId,
          });
        }
      }

      // To Doctor
      if (updatedAppt?.doctor_id) {
         const doc = await db('doctors').where({ id: updatedAppt.doctor_id }).first();
         if (doc?.user_id) {
            await notificationService.createNotification({
              user_id: doc.user_id,
              type: 'patient_arrived',
              title: 'Patient Arrived',
              message: `${patientName} has checked in and is preparing for vitals.`,
              entity_type: 'appointment',
              entity_id: appointmentId,
            });
         }
      }
    } catch (err: any) {
      logger.error(`[AppointmentService] Failed to send check-in notifications for appt #${appointmentId}: ${err.message}`);
    }
  });

  return updatedAppt;
};

export const verifyAndExtractAppointmentToken = (token: string, passedId?: number | string): number | null => {
  if (!token || typeof token !== 'string') {
    return null;
  }

  const secret = getAppointmentActionSecret();

  const parts = token.trim().split('.');
  if (parts.length !== 3) {
    return null;
  }

  const [idStr, expiresStr, hash] = parts;
  if (!/^\d+$/.test(idStr) || !/^\d+$/.test(expiresStr) || !/^[a-f0-9]{64}$/i.test(hash)) {
    return null;
  }

  const apptId = Number(idStr);
  const expiresAt = Number(expiresStr);
  if (!Number.isSafeInteger(apptId) || apptId <= 0 || !Number.isSafeInteger(expiresAt) || expiresAt <= 0) {
    return null;
  }

  if (passedId !== undefined && passedId !== null && String(passedId).trim() !== '') {
    const numericPassedId = Number(passedId);
    if (!Number.isSafeInteger(numericPassedId) || numericPassedId !== apptId) {
      return null;
    }
  }

  const nowSeconds = Math.floor(Date.now() / 1000);
  if (nowSeconds > expiresAt) {
    return null;
  }

  const expectedHash = crypto
    .createHmac('sha256', secret)
    .update(`${apptId}.${expiresAt}`)
    .digest('hex');

  const actualBuf = Buffer.from(hash.toLowerCase(), 'utf8');
  const expectedBuf = Buffer.from(expectedHash, 'utf8');
  if (actualBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(actualBuf, expectedBuf)) {
    return null;
  }

  return apptId;
};

export const confirmByToken = async (dto: { token: string; id?: number | string | null }) => {
  const apptId = verifyAndExtractAppointmentToken(dto.token, dto.id ?? undefined);
  if (!apptId) {
    throw new appError('Invalid or expired confirmation token', 400);
  }

  const appointment = await appointmentsRepo.findById(apptId);
  if (!appointment) {
    throw new appError(`Appointment #${apptId} not found`, 404);
  }

  if (appointment.status !== 'confirmed') {
    await appointmentsRepo.updateStatus(apptId, 'confirmed');
  }

  const updated = await appointmentsRepo.findById(apptId);
  return {
    appointment: updated,
    message: 'Appointment Confirmed Successfully!',
  };
};

export const cancelByToken = async (dto: { token: string; id?: number | string | null }) => {
  const apptId = verifyAndExtractAppointmentToken(dto.token, dto.id ?? undefined);
  if (!apptId) {
    throw new appError('Invalid or expired cancellation token', 400);
  }

  const appointment = await appointmentsRepo.findById(apptId);
  if (!appointment) {
    throw new appError(`Appointment #${apptId} not found`, 404);
  }

  if (appointment.status !== 'cancelled') {
    await appointmentsRepo.updateStatus(apptId, 'cancelled');
  }

  const updated = await appointmentsRepo.findById(apptId);
  return {
    appointment: updated,
    message: 'Appointment Cancelled Successfully.',
  };
};

export const publicAppointmentAction = async (dto: {
  id?: number | string | null;
  action: 'confirm' | 'cancel';
  token: string;
}) => {
  if (dto.action === 'cancel') {
    return cancelByToken(dto);
  }
  return confirmByToken(dto);
};




