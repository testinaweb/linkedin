# Standard Webhooks with thin payloads

Example for the post *"A webhook should be a doorbell"* (26 Jan 2027).

```
producer ──webhook (type + ids, signed)──▶ receiver ──▶ SQS FIFO ──▶ worker ──GET ?ids&next_token──▶ API
```

- `src/signature.ts`: sign and verify per [Standard Webhooks](https://github.com/standard-webhooks/standard-webhooks) (`webhook-id`, `webhook-timestamp`, `webhook-signature`, HMAC-SHA256, key rotation).
- `src/sender.ts`: sends a thin event. The same `webhook-id` on every retry.
- `src/receiver.ts`: verifies, enqueues the ids, answers `202`. FIFO deduplication uses `webhook-id`.
- `src/worker.ts`: fetches the real data from the API, page by page.

```bash
npm install
npm test
```

For production, consider the official libraries: https://github.com/standard-webhooks/standard-webhooks/tree/main/libraries
