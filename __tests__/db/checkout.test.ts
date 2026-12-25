// @vitest-environment node
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"
import { eq } from "drizzle-orm"
import { NextRequest } from "next/server"
import { closeDb, db } from "@/lib/db"
import { coupons, order_items, orders, product_variants, products, users } from "@/lib/db/schema"
import { redeemCoupon } from "@/lib/coupons/find"
import { deleteProduct } from "@/lib/products/save"
import { makeProduct, resetDatabase } from "./helpers"

const m = vi.hoisted(() => ({
  user: null as null | { id: string; email: string; role?: string },
  createSession: vi.fn(),
  printifyPost: vi.fn(),
  event: null as unknown,
}))
vi.mock("@/lib/auth/session", () => ({ getUser: async () => m.user }))
vi.mock("@/lib/stripe/client", () => ({
  stripe: {
    checkout: { sessions: { create: m.createSession } },
    coupons: { create: async () => ({ id: "stripe_coupon" }) },
    webhooks: { constructEvent: () => m.event },
  },
}))
vi.mock("@/lib/printify/client", () => ({ printify: { post: m.printifyPost } }))

const { POST: checkout } = await import("@/app/api/orders/checkout/route")
const { POST: webhook } = await import("@/app/api/stripe/webhook/route")

const post = (body: unknown) =>
  checkout(new NextRequest("http://localhost/api", { method: "POST", body: JSON.stringify(body) }))

function deliver(type: string, orderId: string, over: object = {}) {
  m.event = {
    type,
    data: {
      object: {
        id: `cs_${orderId}`, metadata: { order_id: orderId }, payment_status: "paid", payment_intent: "pi_1", currency: "usd",
        amount_subtotal: 5000, amount_total: 5000, total_details: { amount_discount: 0 },
        customer_details: { email: "buyer@example.com", name: "Dana Levi", address: { line1: "1 Main", city: "Haifa", country: "IL" } },
        ...over,
      },
    },
  }
  return webhook(new NextRequest("http://localhost/api", { method: "POST", headers: { "stripe-signature": "x" }, body: "{}" }))
}

beforeAll(async () => {
  process.env.NEXT_PUBLIC_APP_URL = "http://localhost:3000"
  process.env.PRINTIFY_SHOP_ID = "shop"
  await resetDatabase()
})
beforeEach(() => {
  m.user = null
  m.createSession.mockReset().mockImplementation(async (a) => ({ id: `cs_${a.metadata.order_id}`, url: "https://stripe.test/pay" }))
  m.printifyPost.mockReset().mockResolvedValue({ id: "printify_1" })
})
afterAll(closeDb)

const orderOf = async (i = 0) => {
  const id = m.createSession.mock.calls[i][0].metadata.order_id as string
  return (await db.select().from(orders).where(eq(orders.id, id)))[0]
}

describe("checkout", () => {
  it("charges the database price, whatever the browser sends", async () => {
    const { product, variant } = await makeProduct({ allow_personalization: true })
    const res = await post({ items: [{ product_id: product.id, variant_id: variant.id, quantity: 2, price: 0.01, title: "Free", customText: "דן" }] })
    expect(res.status).toBe(200)
    expect(m.createSession.mock.calls[0][0].line_items[0].price_data.unit_amount).toBe(2500)

    const order = await orderOf()
    expect(order).toMatchObject({ status: "pending", subtotal: 50, total: 50, currency: "USD" })
    expect(order.order_number).toMatch(/^ORD-1\d{4}$/)
    const [item] = await db.select().from(order_items).where(eq(order_items.order_id, order.id))
    expect(item).toMatchObject({ title: product.title, unit_price: 25, total_price: 50, custom_text: "דן" })
  })

  it("rejects draft, hidden, oversold, mismatched and malformed items", async () => {
    const draft = await makeProduct({ status: "draft" })
    const hidden = await makeProduct({}, { is_available: false })
    const low = await makeProduct({}, { inventory: 1 })
    const other = await makeProduct()
    const items = [
      { product_id: draft.product.id, variant_id: draft.variant.id, quantity: 1 },
      { product_id: hidden.product.id, variant_id: hidden.variant.id, quantity: 1 },
      { product_id: low.product.id, variant_id: low.variant.id, quantity: 2 },
      { product_id: other.product.id, variant_id: low.variant.id, quantity: 1 },
      { product_id: "x", variant_id: "' or 1=1", quantity: 1 },
    ]
    for (const item of items) expect((await post({ items: [item] })).status).toBe(400)
    expect(m.createSession).not.toHaveBeenCalled()
  })
})

it("leaves no order behind when Stripe is unreachable", async () => {
  const { product, variant } = await makeProduct()
  const before = await db.$count(orders)
  m.createSession.mockRejectedValue(new Error("Stripe down"))
  expect((await post({ items: [{ product_id: product.id, variant_id: variant.id, quantity: 1 }] })).status).toBe(500)
  expect(await db.$count(orders)).toBe(before)
})

describe("webhook", () => {
  async function placeOrder(couponCode?: string) {
    const { product, variant } = await makeProduct({ type: "printify", printify_id: `pp_${Math.random()}` }, { printify_variant_id: "77" })
    const res = await post({ items: [{ product_id: product.id, variant_id: variant.id, quantity: 2 }], couponCode })
    expect(res.status).toBe(200)
    return { order: await orderOf(), product, variant }
  }
  const stock = async (id: string) => (await db.select().from(product_variants).where(eq(product_variants.id, id)))[0].inventory

  it("fulfils once when Stripe delivers the same event several times at once", async () => {
    await db.insert(coupons).values({ code: "TEN", type: "percentage", value: 10, valid_until: "2099-01-01T00:00:00Z" })
    const { order, product, variant } = await placeOrder("TEN")
    expect(order).toMatchObject({ discount: 5, total: 45, coupon_code: "TEN" })

    const results = await Promise.all([1, 2, 3].map(() => deliver("checkout.session.completed", order.id)))
    expect(results.map((r) => r.status)).toEqual([200, 200, 200])
    await deliver("checkout.session.completed", order.id)

    expect(await stock(variant.id)).toBe(8)
    expect((await db.select().from(coupons).where(eq(coupons.code, "TEN")))[0].uses_count).toBe(1)
    expect(m.printifyPost).toHaveBeenCalledTimes(1)
    expect(m.printifyPost.mock.calls[0][1].line_items).toEqual([{ product_id: product.printify_id, variant_id: 77, quantity: 2 }])
    const [paid] = await db.select().from(orders).where(eq(orders.id, order.id))
    expect(paid).toMatchObject({ status: "processing", customer_email: "buyer@example.com", printify_order_id: "printify_1" })
    expect(paid.shipping_address).toMatchObject({ first_name: "Dana", last_name: "Levi", city: "Haifa" })
  })

  it("keeps a paid order paid when Printify fails, and records why", async () => {
    m.printifyPost.mockRejectedValue(new Error("Printify down"))
    const { order } = await placeOrder()
    expect((await deliver("checkout.session.completed", order.id)).status).toBe(200)
    expect((await db.select().from(orders).where(eq(orders.id, order.id)))[0])
      .toMatchObject({ status: "paid", notes: expect.stringContaining("Printify down") })
  })

  it("waits for delayed payments, removes expired checkouts, keeps failed ones", async () => {
    const a = await placeOrder()
    await deliver("checkout.session.completed", a.order.id, { payment_status: "unpaid" })
    expect((await db.select().from(orders).where(eq(orders.id, a.order.id)))[0].status).toBe("pending")
    await deliver("checkout.session.async_payment_failed", a.order.id)
    expect((await db.select().from(orders).where(eq(orders.id, a.order.id)))[0].status).toBe("cancelled")

    m.createSession.mockClear()
    const b = await placeOrder()
    await deliver("checkout.session.expired", b.order.id)
    expect(await db.select().from(orders).where(eq(orders.id, b.order.id))).toHaveLength(0)
    // an expiry event can't remove a paid order
    m.createSession.mockClear()
    const c = await placeOrder()
    await deliver("checkout.session.completed", c.order.id)
    await deliver("checkout.session.expired", c.order.id)
    expect(await db.select().from(orders).where(eq(orders.id, c.order.id))).toHaveLength(1)
  })

  it("links a guest order to an account only when its email is verified", async () => {
    await db.insert(users).values({ id: "u1", name: "Dana", email: "buyer@example.com" })
    const a = await placeOrder()
    await deliver("checkout.session.completed", a.order.id)
    expect((await db.select().from(orders).where(eq(orders.id, a.order.id)))[0].customer_id).toBeNull()

    await db.update(users).set({ emailVerified: true }).where(eq(users.id, "u1"))
    m.createSession.mockClear()
    const b = await placeOrder()
    await deliver("checkout.session.completed", b.order.id, { customer_details: { email: "Buyer@Example.com" } })
    expect((await db.select().from(orders).where(eq(orders.id, b.order.id)))[0].customer_id).toBe("u1")
  })

  it("keeps order history when the product is deleted", async () => {
    const { order, product } = await placeOrder()
    await deliver("checkout.session.completed", order.id)
    await deleteProduct(product.id)
    expect(await db.select().from(products).where(eq(products.id, product.id))).toHaveLength(0)
    const [item] = await db.select().from(order_items).where(eq(order_items.order_id, order.id))
    expect(item).toMatchObject({ title: product.title, product_id: null, variant_id: null })
  })
})

it("never redeems a coupon past max_uses under concurrency", async () => {
  await db.insert(coupons).values({ code: "TWO", type: "fixed", value: 5, max_uses: 2, valid_until: "2099-01-01T00:00:00Z" })
  const results = await Promise.all(Array.from({ length: 10 }, () => redeemCoupon(db, "TWO")))
  expect(results.filter(Boolean)).toHaveLength(2)
  expect((await db.select().from(coupons).where(eq(coupons.code, "TWO")))[0].uses_count).toBe(2)
})
