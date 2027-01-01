import { getDatabase } from "../database/index.js";
import { validateAppointmentRequest } from "../validation/appointments.validation.js";

/**
 * POST /api/appointments
 * Store an appointment request submitted from the public appointment form.
 * The row is stored with status 'pending'; it is a request, not a booking.
 */
export function createAppointmentRequest(request, response) {
  const { valid, errors, data } = validateAppointmentRequest(
    request.body ?? {},
  );

  if (!valid) {
    return response.status(422).json({
      error: {
        message: "Please correct the highlighted fields.",
        fields: errors,
      },
    });
  }

  const database = getDatabase();

  const service = database
    .prepare("SELECT id FROM services WHERE slug = ?")
    .get(data.serviceSlug);
  const doctor = database
    .prepare("SELECT id FROM doctors WHERE slug = ?")
    .get(data.doctorSlug);

  const insert = database.prepare(
    `INSERT INTO appointments
      (patient_name, patient_email, patient_phone, service_id, doctor_id,
       service_slug, doctor_slug, preferred_date, preferred_time)
     VALUES
      (@patient_name, @patient_email, @patient_phone, @service_id, @doctor_id,
       @service_slug, @doctor_slug, @preferred_date, @preferred_time)`,
  );

  try {
    const result = insert.run({
      patient_name: data.fullName,
      patient_email: data.email,
      patient_phone: data.phone,
      service_id: service?.id ?? null,
      doctor_id: doctor?.id ?? null,
      service_slug: data.serviceSlug,
      doctor_slug: data.doctorSlug,
      preferred_date: data.preferredDate,
      preferred_time: data.preferredTime,
    });

    return response.status(201).json({
      data: { id: Number(result.lastInsertRowid), status: "pending" },
    });
  } catch (error) {
    if (error?.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return response.status(409).json({
        error: {
          message:
            "An appointment request for this service, doctor, date and time already exists.",
        },
      });
    }

    throw error;
  }
}
