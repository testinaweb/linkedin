import { randomUUID } from 'node:crypto';
import type { ThinEvent } from './event.ts';
import { sign } from './signature.ts';

export async function sendWebhook(url: string, secret: string, type: string, ids: string[]): Promise<void> {
  const event: ThinEvent = { type, timestamp: new Date().toISOString(), data: { ids } };
  const body = JSON.stringify(event);
  const id = `msg_${randomUUID()}`; // keep the same id on every retry: it is the idempotency key
  const timestamp = Math.floor(Date.now() / 1000);

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'webhook-id': id,
      'webhook-timestamp': String(timestamp),
      'webhook-signature': sign(secret, id, timestamp, body),
    },
    body,
  });
  if (!res.ok) throw new Error(`webhook ${id} failed: ${res.status}`); // retry with backoff + jitter
}
