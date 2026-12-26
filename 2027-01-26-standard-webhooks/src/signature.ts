import { createHmac, timingSafeEqual } from 'node:crypto';

// Standard Webhooks: sign `${id}.${timestamp}.${body}` with HMAC-SHA256.
// Secrets look like `whsec_<base64>`; signatures look like `v1,<base64>`.
const key = (secret: string) => Buffer.from(secret.replace(/^whsec_/, ''), 'base64');

export function sign(secret: string, id: string, timestamp: number, body: string): string {
  const mac = createHmac('sha256', key(secret)).update(`${id}.${timestamp}.${body}`).digest('base64');
  return `v1,${mac}`;
}

export function verify(
  secret: string,
  headers: { id: string; timestamp: string; signature: string },
  body: string,
  toleranceSeconds = 300,
  now = Math.floor(Date.now() / 1000),
): boolean {
  const timestamp = Number(headers.timestamp);
  if (!Number.isInteger(timestamp) || Math.abs(now - timestamp) > toleranceSeconds) return false;

  const expected = Buffer.from(sign(secret, headers.id, timestamp, body));
  // The header can hold several space-delimited signatures (key rotation).
  return headers.signature.split(' ').some((candidate) => {
    const given = Buffer.from(candidate);
    return given.length === expected.length && timingSafeEqual(given, expected);
  });
}
