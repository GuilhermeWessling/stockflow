type LogLevel = 'info' | 'warn' | 'error'

export function log(level: LogLevel, message: string, context?: unknown) {
  const payload = { level, message, context, timestamp: new Date().toISOString() }
  if (level === 'error') console.error(payload)
  else if (level === 'warn') console.warn(payload)
  else console.info(payload)
}
