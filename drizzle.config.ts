import { defineConfig } from "drizzle-kit"

// Generation/checking is offline. Credentials are only needed by db:migrate.
export default defineConfig({
  dialect: "postgresql",
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
})
