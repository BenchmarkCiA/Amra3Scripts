import { NextRequest, NextResponse } from "next/server"
import type Stripe from "stripe"
import { cancelPendingOrder, discardPendingOrder, markOrderPaid } from "@/lib/orders/fulfill"
import { submitPrintifyOrder } from "@/lib/printify/orders"
import { stripe } from "@/lib/stripe/client"

export async function POST(request: NextRequest) {
  const body = await request.text()
  const sig = request.headers.get("stripe-signature")
  if (!sig) return NextResponse.json({ error: "No signature" }, { status: 400 })

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
  }

  try {
    const session = event.data.object as Stripe.Checkout.Session
    const orderId = session.metadata?.order_id ?? session.client_reference_id
    switch (event.type) {
      case "checkout.session.completed":
        // Delayed payment methods complete later via async_payment_succeeded
        if (session.payment_status !== "unpaid") await fulfillSession(session, orderId)
        break
      case "checkout.session.async_payment_succeeded":
        await fulfillSession(session, orderId)
        break
      case "checkout.session.async_payment_failed":
        if (orderId) await cancelPendingOrder(orderId)
        break
      case "checkout.session.expired":
        if (orderId) await discardPendingOrder(orderId)
        break
    }
  } catch (err) {
    // Non-2xx makes Stripe retry; processing is idempotent
    console.error(`Webhook ${event.type} failed:`, err)
    return NextResponse.json({ error: "Processing failed" }, { status: 500 })
  }

  return NextResponse.json({ received: true })
}

function shippingAddressFrom(session: Stripe.Checkout.Session) {
  const shipping = session.collected_information?.shipping_details
  const details = session.customer_details
  const name = shipping?.name ?? details?.name ?? ""
  const addr = shipping?.address ?? details?.address
  return {
    first_name: name.split(" ")[0] ?? "",
    last_name: name.split(" ").slice(1).join(" "),
    address1: addr?.line1 ?? "",
    address2: addr?.line2 ?? "",
    city: addr?.city ?? "",
    state: addr?.state ?? "",
    zip: addr?.postal_code ?? "",
    country: addr?.country ?? "",
    phone: details?.phone ?? "",
  }
}

async function fulfillSession(session: Stripe.Checkout.Session, orderId: string | null | undefined) {
  if (!orderId) {
    console.error("Webhook: no order for session", session.id)
    return
  }

  const shippingAddress = shippingAddressFrom(session)
  const items = await markOrderPaid(orderId, {
    sessionId: session.id,
    paymentIntentId: typeof session.payment_intent === "string" ? session.payment_intent : null,
    email: session.customer_details?.email ?? "",
    subtotal: (session.amount_subtotal ?? 0) / 100,
    discount: (session.total_details?.amount_discount ?? 0) / 100,
    total: (session.amount_total ?? 0) / 100,
    currency: session.currency ?? "usd",
    shippingAddress,
  })
  if (!items) return // duplicate delivery, or the order was cancelled

  const printifyLines = items
    .filter((i) => i.product_type === "printify")
    .map((i) => ({
      printify_product_id: i.variant?.product.printify_id ?? null,
      printify_variant_id: i.variant?.printify_variant_id ?? null,
      quantity: i.quantity,
    }))
  // Outside the transaction: a slow or failing Printify must not undo a paid order
  if (printifyLines.length) await submitPrintifyOrder(orderId, printifyLines, shippingAddress)
}
