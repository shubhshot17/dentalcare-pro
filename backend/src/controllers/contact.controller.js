import { getDatabase } from "../database/index.js";
import { validateContactEnquiry } from "../validation/contact.validation.js";

/**
 * POST /api/contact
 * Store a contact enquiry submitted from the public contact form.
 */
export function createContactEnquiry(request, response) {
  const { valid, errors, data } = validateContactEnquiry(request.body ?? {});

  if (!valid) {
    return response.status(422).json({
      error: {
        message: "Please correct the highlighted fields.",
        fields: errors,
      },
    });
  }

  const database = getDatabase();
  const result = database
    .prepare(
      `INSERT INTO contact_enquiries (name, email, phone, message)
       VALUES (@name, @email, @phone, @message)`,
    )
    .run(data);

  return response.status(201).json({
    data: { id: Number(result.lastInsertRowid), status: "new" },
  });
}
