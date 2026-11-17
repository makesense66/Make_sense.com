import assert from "node:assert/strict"
import test from "node:test"

import { DatabaseConfigError, getDatabaseUrl } from "../lib/db/env.mjs"

test("missing or blank DATABASE_URL gives an explicit error", () => {
  for (const env of [{}, { DATABASE_URL: "" }, { DATABASE_URL: "   " }]) {
    assert.throws(() => getDatabaseUrl(env), (error) => error instanceof DatabaseConfigError && error.message.includes("DATABASE_URL is required"))
  }
})

test("invalid URLs and wrong protocols do not disclose credentials", () => {
  const secret = "test-secret-do-not-log"
  for (const value of ["invalid", "postgresql:///", "https://user:" + secret + "@example.invalid/db"]) {
    assert.throws(() => getDatabaseUrl({ DATABASE_URL: value }), (error) => {
      assert.ok(error instanceof DatabaseConfigError)
      assert.ok(!error.message.includes(secret))
      assert.ok(!error.message.includes(value))
      return true
    })
  }
})

test("PostgreSQL URLs are preserved including connection options", () => {
  for (const scheme of ["postgres", "postgresql"]) {
    const url = scheme + "://user:test-password@localhost:5432/db?sslmode=require"
    assert.equal(getDatabaseUrl({ DATABASE_URL: "  " + url + "  " }), url)
  }
})
