import { createServer } from 'node:http';
import { SendMessageCommand, SQSClient } from '@aws-sdk/client-sqs';
import { verify } from './signature.ts';

const sqs = new SQSClient({});
const { QUEUE_URL = '', WEBHOOK_SECRET = '' } = process.env;

// The webhook is a doorbell: verify it, enqueue the ids, answer fast.
createServer(async (req, res) => {
  let body = '';
  for await (const chunk of req) body += chunk;

  const ok = verify(
    WEBHOOK_SECRET,
    {
      id: String(req.headers['webhook-id'] ?? ''),
      timestamp: String(req.headers['webhook-timestamp'] ?? ''),
      signature: String(req.headers['webhook-signature'] ?? ''),
    },
    body,
  );
  if (!ok) return res.writeHead(401).end();

  await sqs.send(
    new SendMessageCommand({
      QueueUrl: QUEUE_URL, // FIFO queue: webhook-id dedupes retries for us
      MessageBody: body,
      MessageGroupId: 'webhooks',
      MessageDeduplicationId: String(req.headers['webhook-id']),
    }),
  );
  res.writeHead(202).end();
}).listen(3000);
