import { and, eq, isNull, lt, or, sql } from "drizzle-orm"
import { db, type DbOrTx } from "@/lib/db"
import { coupons } from "@/lib/db/schema"

export async function findCoupon(code: string) {
  const [coupon] = await db.select().from(coupons).where(eq(coupons.code, code.toUpperCase().trim()))
  return coupon ?? null
}

/** Counts one use without exceeding max_uses, even when orders are paid at the same moment. */
export async function redeemCoupon(tx: DbOrTx, code: string): Promise<boolean> {
  const updated = await tx.update(coupons)
    .set({ uses_count: sql`${coupons.uses_count} + 1` })
    .where(and(eq(coupons.code, code), or(isNull(coupons.max_uses), lt(coupons.uses_count, coupons.max_uses))))
    .returning({ id: coupons.id })
  return updated.length > 0
}
