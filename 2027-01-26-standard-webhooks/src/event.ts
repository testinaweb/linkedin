// A thin payload: the event type and the ids. No data, nothing sensitive in transit.
export interface ThinEvent {
  type: string; // e.g. "order.updated"
  timestamp: string; // ISO 8601
  data: { ids: string[] };
}
