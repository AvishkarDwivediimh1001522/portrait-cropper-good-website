type Level = "debug" | "info" | "warn" | "error";

const order: Record<Level, number> = { debug: 0, info: 1, warn: 2, error: 3 };
const min = order[(process.env.NEXT_PUBLIC_LOG_LEVEL as Level) ?? "info"] ?? order.info;

/** One JSON object per line. Never pass file names or image data: they are private. */
export function log(level: Level, event: string, data: Record<string, unknown> = {}) {
  if (order[level] < min) return;
  // eslint-disable-next-line no-console
  console[level](JSON.stringify({ time: new Date().toISOString(), level, event, ...data }));
}
