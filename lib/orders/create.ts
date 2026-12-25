import { sql } from "drizzle-orm"
import { db, type DbOrTx } from "@/lib/db"
import { order_items, orders } from "@/lib/db/schema"
import type { Currency } from "@/types"
import type { PricedLine } from "./pricing"

const round2 = (n: number) => Math.round(n * 100) / 100

async function nextOrderNumber(tx: DbOrTx): Promise<string> {
  const { rows } = await tx.execute<{ n: string }>(sql`select nextval('order_number_seq') as n`)
  return `ORD-${rows[0].n}`
}

/** Creates a pending order with its items before the customer is sent to Stripe. */
export async function createPendingOrder(opts: {
  lines: PricedLine[]
  email: string
  customerId: string | null
  currency: string
  discount: number
  couponCode: string | null
}) {
  const subtotal = round2(opts.lines.reduce((s, l) => s + l.unit_price * l.quantity, 0))

  return db.transaction(async (tx) => {
    const [order] = await tx.insert(orders).values({
      order_number: await nextOrderNumber(tx),
      customer_email: opts.email,
      customer_id: opts.customerId,
      status: "pending",
      subtotal,
      discount: opts.discount,
      total: Math.max(0, round2(subtotal - opts.discount)),
      currency: opts.currency.toUpperCase() as Currency,
      coupon_code: opts.couponCode,
      shipping_address: {},
    }).returning({ id: orders.id, order_number: orders.order_number })

    await tx.insert(order_items).values(opts.lines.map((l) => ({
      order_id: order.id,
      product_id: l.product_id,
      variant_id: l.variant_id,
      product_type: l.product_type,
      title: l.title,
      variant_title: l.variant_title,
      sku: l.sku,
      quantity: l.quantity,
      unit_price: l.unit_price,
      total_price: round2(l.unit_price * l.quantity),
      image_url: l.image_url,
      custom_text: l.custom_text,
    })))

    return order
  })
}
