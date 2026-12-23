/**
 * SANITIZED SHOWCASE TEST EXAMPLE — Adapted from backend/src/test/p8-chapa-unit.test.js
 *
 * Uses synthetic test constants only. Never touches a live database or Chapa API.
 */

import { describe, it, expect } from 'vitest';
import {
  hmacSha256Hex,
  verifyChapaWebhookSignature,
} from '../../examples/backend/api-route.example.js';

const WEBHOOK_SECRET = 'synthetic-unit-webhook-secret';

describe('Chapa webhook HMAC-SHA256 verification', () => {
  const rawBody = JSON.stringify({
    event: 'charge.success',
    tx_ref: 'MSB-ORD-EXAMPLE-1',
    status: 'success',
    amount: '115.00',
    currency: 'ETB',
  });

  it('accepts x-chapa-signature over exact raw body bytes', () => {
    const signature = hmacSha256Hex(WEBHOOK_SECRET, rawBody);
    const result = verifyChapaWebhookSignature({
      rawBody: Buffer.from(rawBody, 'utf8'),
      headers: { 'x-chapa-signature': signature },
      secret: WEBHOOK_SECRET,
    });
    expect(result).toEqual({ valid: true, scheme: 'x-chapa-signature', reason: null });
  });

  it('accepts chapa-signature = HMAC(secret, secret)', () => {
    const signature = hmacSha256Hex(WEBHOOK_SECRET, WEBHOOK_SECRET);
    const result = verifyChapaWebhookSignature({
      rawBody: Buffer.from(rawBody, 'utf8'),
      headers: { 'chapa-signature': signature },
      secret: WEBHOOK_SECRET,
    });
    expect(result).toEqual({ valid: true, scheme: 'chapa-signature', reason: null });
  });

  it('rejects forged signatures cleanly without throwing', () => {
    const result = verifyChapaWebhookSignature({
      rawBody: Buffer.from(rawBody, 'utf8'),
      headers: { 'x-chapa-signature': 'f'.repeat(64) },
      secret: WEBHOOK_SECRET,
    });
    expect(result).toEqual({ valid: false, scheme: null, reason: 'SIGNATURE_MISMATCH' });
  });

  it('rejects deliveries missing signature headers', () => {
    const result = verifyChapaWebhookSignature({
      rawBody: Buffer.from(rawBody, 'utf8'),
      headers: {},
      secret: WEBHOOK_SECRET,
    });
    expect(result).toEqual({ valid: false, scheme: null, reason: 'SIGNATURE_HEADERS_MISSING' });
  });
});
