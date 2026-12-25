import { migrate } from "drizzle-orm/node-postgres/migrator"
import { closeDb, db } from "@/lib/db"
import { seed } from "@/lib/db/seed"

/** Applies pending migrations and default settings: npm run db:migrate */
async function main() {
  await migrate(db, { migrationsFolder: "./drizzle" })
  await seed(db)
  console.log("Database is up to date")
}

main()
  .catch((err) => { console.error(err); process.exitCode = 1 })
  .finally(closeDb)
