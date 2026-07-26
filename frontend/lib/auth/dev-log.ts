/** Safe development-only auth logging — never log secrets or full recovery URLs. */
export function authDevLog(message: string, meta?: Record<string, unknown>): void {
  if (process.env.NODE_ENV !== "development") return;
  if (meta) {
    console.info(`[auth] ${message}`, meta);
  } else {
    console.info(`[auth] ${message}`);
  }
}
