import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres"
import { Pool } from "pg"
import * as schema from "./schema"

export type Database = NodePgDatabase<typeof schema>
export type Transaction = Parameters<Parameters<Database["transaction"]>[0]>[0]
/** Either the shared connection or an open transaction */
export type DbOrTx = Database | Transaction

let instance: Database | null = null

function getDb(): Database {
  if (!instance) {
    const connectionString = process.env.DATABASE_URL
    if (!connectionString) throw new Error("DATABASE_URL is not set")
    const pool = new Pool({ connectionString, max: 5, idleTimeoutMillis: 10_000, connectionTimeoutMillis: 15_000 })
    // Neon closes idle connections; without a listener that would crash the process
    pool.on("error", (err) => console.error("Idle database connection error:", err.message))
    instance = drizzle(pool, { schema, casing: "snake_case" })
  }
  return instance
}

/** Server-only database client. Connects on first use, so builds don't need DATABASE_URL. */
export const db = new Proxy({} as Database, {
  get(_target, prop) {
    const real = getDb()
    const value = Reflect.get(real, prop, real)
    return typeof value === "function" ? value.bind(real) : value
  },
})

/** Closes the pool (scripts and tests). */
export async function closeDb() {
  if (!instance) return
  await (instance as Database & { $client: Pool }).$client.end()
  instance = null
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** Postgres rejects malformed uuids with an error, so check ids from URLs and requests first. */
export const isUuid = (v: unknown): v is string => typeof v === "string" && UUID_RE.test(v)

/** True for a unique-constraint violation, including when Drizzle wraps the driver error. */
export function isUniqueViolation(err: unknown): boolean {
  const e = err as { code?: string; cause?: { code?: string } } | null
  return e?.code === "23505" || e?.cause?.code === "23505"
}
