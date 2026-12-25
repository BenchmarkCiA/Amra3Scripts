import { and, desc, eq, ne } from "drizzle-orm"
import { db, isUuid } from "@/lib/db"
import { orders } from "@/lib/db/schema"

/** A customer's own orders. Pending ones are unfinished checkouts, so they are never shown. */
const ownOrders = (userId: string) => and(eq(orders.customer_id, userId), ne(orders.status, "pending"))

export function listCustomerOrders(userId: string, limit?: number) {
  return db.query.orders.findMany({
    columns: { id: true, order_number: true, status: true, customer_status: true, total: true, currency: true, created_at: true },
    where: ownOrders(userId),
    orderBy: desc(orders.created_at),
    limit,
    with: { order_items: { columns: { title: true, quantity: true, image_url: true } } },
  })
}

export async function getCustomerOrder(userId: string, orderId: string) {
  if (!isUuid(orderId)) return null
  const order = await db.query.orders.findFirst({
    where: and(ownOrders(userId), eq(orders.id, orderId)),
    with: { order_items: true },
  })
  return order ?? null
}
