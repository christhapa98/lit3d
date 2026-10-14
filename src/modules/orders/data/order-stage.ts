export function orderStage(status: string) {
  const stages: Record<string, number> = { received: 0, confirmed: 1, queued: 2, printing: 2, quality_check: 2, ready: 3, dispatched: 4, completed: 5 };
  return stages[status] ?? 0;
}
