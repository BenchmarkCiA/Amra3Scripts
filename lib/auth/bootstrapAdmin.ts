import { eq } from "drizzle-orm"
import type { DbOrTx } from "@/lib/db"
import { users } from "@/lib/db/schema"

/**
 * Gives the store its first admin: the registered user whose email is ADMIN_EMAIL.
 * Only in preview builds, which sit behind Vercel login, because sign-up emails aren't
 * verified. Does nothing once any admin exists.
 */
export async function bootstrapAdmin(db: DbOrTx): Promise<string> {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  if (process.env.VERCEL_ENV !== "preview") return "First admin: skipped (not a preview build)"
  if (!email) return "First admin: skipped (ADMIN_EMAIL is not set)"
  const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.role, "admin")).limit(1)
  if (existing) return "First admin: already set"
  const updated = await db.update(users).set({ role: "admin" }).where(eq(users.email, email)).returning({ id: users.id })
  return updated.length ? "First admin: granted" : "First admin: that user has not registered yet"
}
