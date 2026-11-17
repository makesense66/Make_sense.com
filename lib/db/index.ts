import "server-only"

import { drizzle } from "drizzle-orm/postgres-js"
import postgres from "postgres"

import { getDatabaseUrl } from "./env.mjs"
import * as schema from "./schema"

function createDatabase() {
  const client = postgres(getDatabaseUrl(), {
    max: 5,
    connect_timeout: 10,
    idle_timeout: 20,
    onnotice: () => {},
  })
  return drizzle(client, { schema, logger: false })
}

// Reuse one pool through development hot reloads. No connection or env check on import.
const databaseCache = globalThis as typeof globalThis & {
  __guestbookDb?: ReturnType<typeof createDatabase>
}

export function getDb() {
  return databaseCache.__guestbookDb ??= createDatabase()
}
