import "server-only";

type LogLevel = "info" | "warn" | "error";

type EventContext = Record<string, string | number | boolean | null | undefined>;

export function recordServerEvent(
  level: LogLevel,
  event: string,
  context: EventContext = {},
  error?: unknown,
): void {
  const payload = JSON.stringify({
    timestamp: new Date().toISOString(),
    level,
    event,
    ...context,
    ...(error instanceof Error ? { error: error.message, stack: error.stack } : {}),
  });
  if (level === "error") console.error(payload);
  else if (level === "warn") console.warn(payload);
  else console.info(payload);
}
