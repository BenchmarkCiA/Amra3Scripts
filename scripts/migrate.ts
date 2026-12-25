import { migrate } from "drizzle-orm/node-postgres/migrator"
import { bootstrapAdmin } from "@/lib/auth/bootstrapAdmin"
import { closeDb, db } from "@/lib/db"
import { seed } from "@/lib/db/seed"

/** Applies pending migrations and default settings. Runs before every Vercel build. */
async function main() {
  if (!process.env.DATABASE_URL) {
    console.warn("DATABASE_URL is not set: skipping database migrations")
    return
  }
  // Migrations need a direct connection rather than Neon's pooler
  process.env.DATABASE_URL = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL

  await migrate(db, { migrationsFolder: "./drizzle" })
  await seed(db)
  console.log("Database is up to date")
  console.log(await bootstrapAdmin(db))
}

main()
  .catch((err) => { console.error(err); process.exitCode = 1 })
  .finally(closeDb)
