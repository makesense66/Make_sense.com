export class DatabaseConfigError extends Error {
  constructor(message) {
    super(message)
    this.name = "DatabaseConfigError"
  }
}

// Shared by the server connection and the explicit migration command.
// Never put the supplied URL into an error message.
export function getDatabaseUrl(env = process.env) {
  const value = env.DATABASE_URL?.trim()
  if (!value) {
    throw new DatabaseConfigError("DATABASE_URL is required. Configure it on the server or in .env.local.")
  }
  try {
    const url = new URL(value)
    if (!["postgres:", "postgresql:"].includes(url.protocol) || !url.hostname) throw new Error()
  } catch {
    throw new DatabaseConfigError("DATABASE_URL must be a valid postgres:// or postgresql:// connection URL.")
  }
  return value
}
