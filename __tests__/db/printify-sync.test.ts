// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest"
import { eq } from "drizzle-orm"
import { closeDb, db } from "@/lib/db"
import { product_variants } from "@/lib/db/schema"
import { syncPrintifyProducts } from "@/lib/printify/sync"
import { listHomeProducts } from "@/lib/products/queries"
import { makeProduct, resetDatabase } from "./helpers"

const m = vi.hoisted(() => ({ get: vi.fn() }))
vi.mock("@/lib/printify/client", () => ({ printify: { get: m.get } }))

const variant = (id: number, price: number, is_enabled: boolean, is_available = true) =>
  ({ id, title: `V${id}`, sku: `s${id}`, cost: 500, price, is_available, is_enabled, options: [id] })
const remote = (variants: object[]) => ({
  data: [{
    id: "p1", title: "Eagle Tee", description: "", tags: [], variants,
    images: [{ src: "https://images-api.printify.com/a.png", position: 0 }, { src: "https://images-api.printify.com/b.png", position: 1 }],
    options: [{ name: "Size", values: [1, 2, 3].map((id) => ({ id, title: `S${id}` })) }],
  }],
})
const onSale = async () =>
  (await db.select().from(product_variants).where(eq(product_variants.is_available, true)))
    .map((v) => v.printify_variant_id).sort()

beforeAll(async () => {
  process.env.PRINTIFY_SHOP_ID = "1"
  await resetDatabase()
})
afterAll(closeDb)

describe("printify sync", () => {
  it("sells only variants that are both enabled by the merchant and in stock", async () => {
    m.get.mockResolvedValue(remote([variant(1, 1500, false), variant(2, 2550, true), variant(3, 1000, true, false)]))
    expect(await syncPrintifyProducts()).toEqual({ synced: 1, errors: 0 })
    expect(await onSale()).toEqual(["2"])
  })

  it("applies a changed selection to variants that were already synced", async () => {
    m.get.mockResolvedValue(remote([variant(1, 1500, true), variant(2, 2550, false), variant(3, 1000, true, false)]))
    await syncPrintifyProducts()
    expect(await onSale()).toEqual(["1"])
  })
})

describe("homepage products", () => {
  it("returns one slim row per product, priced from variants on sale", async () => {
    const [tee] = await listHomeProducts("il")
    expect(tee).toEqual({
      id: expect.any(String), title: "Eagle Tee", slug: expect.any(String), category_slug: null, allow_personalization: false, price: 15,
      image: expect.objectContaining({ url: "https://images-api.printify.com/a.png" }),
    })
  })

  it("respects the country, and has no price when nothing is on sale", async () => {
    await makeProduct({ title: "US only", country_codes: ["us"] }, { is_available: false })
    expect((await listHomeProducts("il")).map((p) => p.title)).not.toContain("US only")
    expect((await listHomeProducts("us")).find((p) => p.title === "US only")?.price).toBeNull()
  })
})
