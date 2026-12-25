import { NextRequest, NextResponse } from "next/server"
import { createCheckoutSession } from "@/lib/stripe/checkout"
import { eq } from "drizzle-orm"
import { getUser } from "@/lib/auth/session"
import { db } from "@/lib/db"
import { orders } from "@/lib/db/schema"
import { parseRequestedItems, priceItems, PricingError } from "@/lib/orders/pricing"
import { evaluateCoupon } from "@/lib/coupons/calculate"
import { findCoupon } from "@/lib/coupons/find"
import { createPendingOrder } from "@/lib/orders/create"
import { discardPendingOrder } from "@/lib/orders/fulfill"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const lines = await priceItems(parseRequestedItems(body.items))
    const user = await getUser()

    let discount = 0
    let couponCode: string | null = null
    if (typeof body.couponCode === "string" && body.couponCode.trim()) {
      const result = evaluateCoupon(await findCoupon(body.couponCode), lines)
      if (!result.valid) {
        return NextResponse.json({ error: result.message }, { status: 400 })
      }
      discount = result.discount
      couponCode = result.code
    }

    const currency = "usd"
    const order = await createPendingOrder({
      lines,
      email: user?.email ?? "",
      customerId: user?.id ?? null,
      currency,
      discount,
      couponCode,
    })

    const session = await createCheckoutSession({
      orderId: order.id,
      lines,
      currency,
      customerEmail: user?.email,
      discountAmount: discount,
      couponCode: couponCode ?? undefined,
    }).catch(async (err) => {
      await discardPendingOrder(order.id)
      throw err
    })

    await db.update(orders).set({ stripe_session_id: session.id }).where(eq(orders.id, order.id))

    if (!session.url) throw new Error("Stripe returned no checkout URL")
    return NextResponse.json({ url: session.url })
  } catch (err) {
    if (err instanceof PricingError) {
      return NextResponse.json({ error: err.message }, { status: 400 })
    }
    console.error("Checkout error:", err)
    return NextResponse.json({ error: "Failed to create checkout session" }, { status: 500 })
  }
}
