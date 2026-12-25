import { eq } from "drizzle-orm"
import { closeDb, db } from "@/lib/db"
import { users } from "@/lib/db/schema"

/** Makes a registered user the store admin: npm run admin:grant -- someone@example.com */
async function main() {
  const email = process.argv[2]?.trim().toLowerCase()
  if (!email) throw new Error("Usage: npm run admin:grant -- <email>")
  const updated = await db.update(users).set({ role: "admin" }).where(eq(users.email, email)).returning({ id: users.id })
  if (!updated.length) throw new Error("No registered user with that email. Sign up on the site first.")
  console.log("Admin access granted")
}

main()
  .catch((err) => { console.error(err instanceof Error ? err.message : err); process.exitCode = 1 })
  .finally(closeDb)
