import { sql } from "drizzle-orm"
import { migrate } from "drizzle-orm/node-postgres/migrator"
import { db } from "@/lib/db"
import { product_variants, products } from "@/lib/db/schema"
import { seed } from "@/lib/db/seed"

/** Recreates the schema from the real migrations. Refuses to touch anything but a local database. */
export async function resetDatabase() {
  const { hostname } = new URL(process.env.DATABASE_URL!)
  if (!["localhost", "127.0.0.1"].includes(hostname)) throw new Error("Tests only run against a local database")
  await db.execute(sql`drop schema if exists drizzle cascade`)
  await db.execute(sql`drop schema public cascade`)
  await db.execute(sql`create schema public`)
  await migrate(db, { migrationsFolder: "./drizzle" })
  await seed(db)
}

let n = 0
export async function makeProduct(
  product: Partial<typeof products.$inferInsert> = {},
  variant: Partial<typeof product_variants.$inferInsert> = {}
) {
  n++
  const [p] = await db.insert(products)
    .values({ type: "manual", title: `Tee ${n}`, slug: `tee-${n}`, status: "active", ...product }).returning()
  const [v] = await db.insert(product_variants)
    .values({ product_id: p.id, title: "M", price: 25, inventory: 10, options: { size: "M" }, ...variant }).returning()
  return { product: p, variant: v }
}

