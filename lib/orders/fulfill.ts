import { and, eq, gte, sql } from "drizzle-orm"
import { redeemCoupon } from "@/lib/coupons/find"
import { db, isUuid } from "@/lib/db"
import { orders, product_variants, users } from "@/lib/db/schema"
import type { Address, Currency } from "@/types"

export interface PaidOrderDetails {
  sessionId: string
  paymentIntentId: string | null
  email: string
  subtotal: number
  discount: number
  total: number
  currency: string
  shippingAddress: Address
}

/**
 * Marks a pending order as paid, reduces stock and counts the coupon, all or nothing.
 * Returns the order's items, or null when it was already processed (Stripe re-delivers events).
 */
export async function markOrderPaid(orderId: string, d: PaidOrderDetails) {
  if (!isUuid(orderId)) return null

  return db.transaction(async (tx) => {
    // Only the first delivery finds the order still pending
    const [order] = await tx.update(orders).set({
      status: "paid",
      stripe_session_id: d.sessionId,
      stripe_payment_intent_id: d.paymentIntentId,
      customer_email: d.email,
      subtotal: d.subtotal,
      discount: d.discount,
      total: d.total,
      currency: d.currency.toUpperCase() as Currency,
      shipping_address: d.shippingAddress,
    })
      .where(and(eq(orders.id, orderId), eq(orders.status, "pending")))
      .returning({ id: orders.id, coupon_code: orders.coupon_code, customer_id: orders.customer_id })
    if (!order) return null

    // Guest checkout: attach to an account only if its owner proved the address is theirs
    if (!order.customer_id && d.email) {
      const [owner] = await tx.select({ id: users.id }).from(users)
        .where(and(eq(users.email, d.email.toLowerCase()), eq(users.emailVerified, true)))
      if (owner) await tx.update(orders).set({ customer_id: owner.id }).where(eq(orders.id, order.id))
    }

    const items = await tx.query.order_items.findMany({
      where: (i, { eq }) => eq(i.order_id, order.id),
      with: { variant: { with: { product: { columns: { printify_id: true } } } } },
    })

    // Sorted so that two orders with the same variants lock rows in the same order
    for (const item of [...items].sort((a, b) => (a.variant_id ?? "").localeCompare(b.variant_id ?? ""))) {
      if (!item.variant_id) continue
      await tx.update(product_variants)
        .set({ inventory: sql`greatest(${product_variants.inventory} - ${item.quantity}, 0)` })
        .where(and(eq(product_variants.id, item.variant_id), gte(product_variants.inventory, 0)))
    }

    if (order.coupon_code) await redeemCoupon(tx, order.coupon_code)

    return items
  })
}

/** Payment failed: keep the order for reference. */
export async function cancelPendingOrder(orderId: string) {
  if (!isUuid(orderId)) return
  await db.update(orders).set({ status: "cancelled" }).where(and(eq(orders.id, orderId), eq(orders.status, "pending")))
}

/** Abandoned checkout: drop the never-paid order so it doesn't clutter admin and account views. */
export async function discardPendingOrder(orderId: string) {
  if (!isUuid(orderId)) return
  await db.delete(orders).where(and(eq(orders.id, orderId), eq(orders.status, "pending")))
}
