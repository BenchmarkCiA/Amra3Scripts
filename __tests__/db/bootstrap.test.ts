// @vitest-environment node
import { afterAll, afterEach, beforeAll, beforeEach, expect, it, vi } from "vitest"
import { eq } from "drizzle-orm"
import { bootstrapAdmin } from "@/lib/auth/bootstrapAdmin"
import { closeDb, db } from "@/lib/db"
import { users } from "@/lib/db/schema"
import { resetDatabase } from "./helpers"

const admins = async () => (await db.select({ id: users.id }).from(users).where(eq(users.role, "admin"))).map((u) => u.id)

beforeAll(resetDatabase)
beforeEach(async () => {
  await db.delete(users)
  await db.insert(users).values([
    { id: "owner", name: "Owner", email: "owner@example.com" },
    { id: "other", name: "Other", email: "other@example.com" },
  ])
  vi.stubEnv("VERCEL_ENV", "preview")
  vi.stubEnv("ADMIN_EMAIL", " Owner@Example.com ")
})
afterEach(() => vi.unstubAllEnvs())
afterAll(closeDb)

it("grants the configured user once, in previews", async () => {
  expect(await bootstrapAdmin(db)).toContain("granted")
  expect(await admins()).toEqual(["owner"])
})

it("does nothing in production, without ADMIN_EMAIL, or for an unknown email", async () => {
  vi.stubEnv("VERCEL_ENV", "production")
  await bootstrapAdmin(db)
  vi.stubEnv("VERCEL_ENV", "preview")
  vi.stubEnv("ADMIN_EMAIL", "")
  await bootstrapAdmin(db)
  vi.stubEnv("ADMIN_EMAIL", "nobody@example.com")
  await bootstrapAdmin(db)
  expect(await admins()).toEqual([])
})

it("does nothing once an admin exists", async () => {
  await db.update(users).set({ role: "admin" }).where(eq(users.id, "other"))
  await bootstrapAdmin(db)
  expect(await admins()).toEqual(["other"])
})
