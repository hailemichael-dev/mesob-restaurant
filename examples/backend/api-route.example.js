/**
 * SANITIZED SHOWCASE EXAMPLE — Adapted from:
 * - backend/src/modules/menu/menu.routes.js
 * - backend/src/modules/payments/chapa.signature.js
 *
 * Demonstrates:
 * - Static Express sub-paths mounted strictly above parameterized /:id routes
 * - Explicit auth, role, and allow-listed body validation per route
 * - Timing-safe HMAC-SHA256 webhook signature verification using raw bytes
 */

import crypto from 'crypto';
import { Router } from 'express';

export function buildMenuRoutesExample({ requireAuth, requireManager, requireRole, validate, handlers }) {
  const router = Router();

  // Static reorder route MUST stay above PATCH /menu/categories/:id
  router.patch(
    '/menu/categories/reorder',
    requireAuth,
    requireManager,
    validate({
      allowedBodyFields: ['categoryIds'],
      bodyRules: { categoryIds: { required: true, type: 'array' } },
    }),
    handlers.reorderCategories
  );

  router.patch(
    '/menu/categories/:id',
    requireAuth,
    requireManager,
    validate({
      paramsRules: { id: { isUuid: true } },
      allowedBodyFields: ['name', 'description', 'displayOrder', 'isActive'],
    }),
    handlers.updateCategory
  );

  // Chef & Manager share 86-list availability toggles
  router.patch(
    '/menu/:id/availability',
    requireAuth,
    requireRole('manager', 'chef'),
    validate({
      paramsRules: { id: { isUuid: true } },
      allowedBodyFields: ['isAvailable'],
    }),
    handlers.toggleMenuAvailability
  );

  return router;
}

export function hmacSha256Hex(secret, payload) {
  return crypto.createHmac('sha256', secret).update(payload).digest('hex');
}

export function timingSafeHexEqual(actual, expected) {
  const left = String(actual || '').trim().toLowerCase();
  const right = String(expected || '').trim().toLowerCase();
  if (!left || !right || left.length !== right.length) return false;
  return crypto.timingSafeEqual(Buffer.from(left, 'utf8'), Buffer.from(right, 'utf8'));
}

export function verifyChapaWebhookSignature({ rawBody, headers, secret }) {
  const normalizedSecret = String(secret || '');
  if (!normalizedSecret) return { valid: false, scheme: null, reason: 'WEBHOOK_SECRET_MISSING' };

  const xSig = headers?.['x-chapa-signature'];
  const chapaSig = headers?.['chapa-signature'];
  if (!xSig && !chapaSig) return { valid: false, scheme: null, reason: 'SIGNATURE_HEADERS_MISSING' };

  const rawPayload = Buffer.isBuffer(rawBody) ? rawBody : Buffer.from(String(rawBody ?? ''), 'utf8');
  if (xSig && timingSafeHexEqual(xSig, hmacSha256Hex(normalizedSecret, rawPayload.toString('utf8')))) {
    return { valid: true, scheme: 'x-chapa-signature', reason: null };
  }
  if (chapaSig && timingSafeHexEqual(chapaSig, hmacSha256Hex(normalizedSecret, normalizedSecret))) {
    return { valid: true, scheme: 'chapa-signature', reason: null };
  }

  return { valid: false, scheme: null, reason: 'SIGNATURE_MISMATCH' };
}
