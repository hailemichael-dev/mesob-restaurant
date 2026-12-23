/**
 * SANITIZED SHOWCASE EXAMPLE — Adapted from backend/src/middleware/validate.js
 *
 * Demonstrates strict API request-boundary validation:
 * - Rejects unexpected fields (mass-assignment protection)
 * - Validates UUIDs, emails, @gmail.com staff addresses, enums, string lengths,
 *   numeric bounds, and regex patterns
 */

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const GMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@gmail\.com$/i;
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export const isValidUuid = (str) => typeof str === 'string' && UUID_REGEX.test(str);
export const isValidEmail = (str) => typeof str === 'string' && EMAIL_REGEX.test(str);
export const isValidGmail = (str) => typeof str === 'string' && GMAIL_REGEX.test(str.trim());

export function validate(schema = {}) {
  return (req, res, next) => {
    const errors = [];

    if (schema.allowedBodyFields && req.body && typeof req.body === 'object') {
      const extraFields = Object.keys(req.body).filter(
        (field) => !schema.allowedBodyFields.includes(field)
      );
      if (extraFields.length > 0) {
        errors.push({
          field: extraFields.join(', '),
          message: `Unexpected or unauthorized fields: [${extraFields.join(', ')}].`,
        });
      }
    }

    if (schema.bodyRules && req.body) {
      for (const [field, rules] of Object.entries(schema.bodyRules)) {
        const val = req.body[field];
        if (rules.required && (val === undefined || val === null || val === '')) {
          errors.push({ field, message: `${field} is required.` });
          continue;
        }
        if (val !== undefined && val !== null) {
          if (rules.isGmail && !isValidGmail(val)) {
            errors.push({ field, message: `${field} must be a valid @gmail.com address.` });
          }
          if (rules.isEmail && !isValidEmail(val)) {
            errors.push({ field, message: `${field} must be a valid email address.` });
          }
          if (rules.isUuid && !isValidUuid(val)) {
            errors.push({ field, message: `${field} must be a valid UUID.` });
          }
          if (rules.enum && !rules.enum.includes(val)) {
            errors.push({ field, message: `${field} must be one of [${rules.enum.join(', ')}].` });
          }
          if (rules.minLength && typeof val === 'string' && val.length < rules.minLength) {
            errors.push({ field, message: `${field} must be at least ${rules.minLength} characters.` });
          }
          if (rules.maxLength && typeof val === 'string' && val.length > rules.maxLength) {
            errors.push({ field, message: `${field} must be at most ${rules.maxLength} characters.` });
          }
        }
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed.',
        error: { code: 'VALIDATION_ERROR', status: 400, details: errors },
      });
    }

    return next();
  };
}
