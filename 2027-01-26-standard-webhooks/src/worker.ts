import type { ThinEvent } from './event.ts';

// The worker pulls the real data from the API, at its own pace, with pagination.
export async function handle(event: ThinEvent, apiBase: string, token: string): Promise<unknown[]> {
  const items: unknown[] = [];
  let next: string | undefined;
  do {
    const url = new URL('/v1/items', apiBase);
    url.searchParams.set('ids', event.data.ids.join(','));
    if (next) url.searchParams.set('next_token', next);

    const res = await fetch(url, { headers: { authorization: `Bearer ${token}` } });
    if (!res.ok) throw new Error(`fetch failed: ${res.status}`); // message goes back to the queue
    const page = (await res.json()) as { items: unknown[]; next_token?: string };
    items.push(...page.items);
    next = page.next_token;
  } while (next);
  return items;
}
