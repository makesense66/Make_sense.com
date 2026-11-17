import nextEnv from "@next/env"
import { drizzle } from "drizzle-orm/postgres-js"
import { migrate } from "drizzle-orm/postgres-js/migrator"
import postgres from "postgres"
import { fileURLToPath } from "node:url"

import { DatabaseConfigError, getDatabaseUrl } from "../lib/db/env.mjs"

const { loadEnvConfig } = nextEnv

// Run manually, never from build/start or application initialization.
async function main() {
  loadEnvConfig(process.cwd())
  const client = postgres(getDatabaseUrl(), { max: 1, connect_timeout: 10, onnotice: () => {} })
  try {
    await migrate(drizzle(client, { logger: false }), {
      migrationsFolder: fileURLToPath(new URL("../drizzle/", import.meta.url)),
    })
    console.log("Database migrations completed.")
  } finally {
    await client.end({ timeout: 5 })
  }
}

main().catch((error) => {
  // Driver errors may contain sensitive context; do not print the raw error or URL.
  console.error(error instanceof DatabaseConfigError
    ? error.message
    : "Database migration failed. Verify database connectivity, permissions and migration SQL; credentials are not logged.")
  process.exitCode = 1
})
