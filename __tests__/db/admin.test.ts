// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"
import { asc, eq } from "drizzle-orm"
import { NextRequest } from "next/server"
import { getAuth } from "@/lib/auth/server"
import { closeDb, db } from "@/lib/db"
import { categories, customers, product_variants, products, sessions, users } from "@/lib/db/schema"
import { getActiveProduct, listActiveProducts } from "@/lib/products/queries"
import { createProduct, updateProduct } from "@/lib/products/save"
import { makeProduct, resetDatabase } from "./helpers"

const m = vi.hoisted(() => ({ headers: new Headers() }))
vi.mock("next/headers", () => ({ headers: async () => m.headers, cookies: async () => ({ set() {} }) }))

const ORIGIN = "http://localhost:3000"
const authRequest = (path: string, body: object) =>
  getAuth().handler(new Request(`${ORIGIN}/api/auth${path}`, {
    method: "POST", headers: { "Content-Type": "application/json", Origin: ORIGIN }, body: JSON.stringify(body),
  }))
const cookieFrom = (res: Response) => res.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ")

let customerCookie = ""
let adminCookie = ""

beforeAll(async () => {
  process.env.BETTER_AUTH_SECRET = "test-secret-test-secret-test-secret"
  process.env.NEXT_PUBLIC_APP_URL = ORIGIN
  await resetDatabase()
  const res = await authRequest("/sign-up/email", { name: "Dana Bat Levi", email: "dana@example.com", password: "password1", marketingConsent: true })
  expect(res.status).toBe(200)
  customerCookie = cookieFrom(res)
  adminCookie = cookieFrom(await authRequest("/sign-up/email", { name: "Admin", email: "admin@example.com", password: "password1" }))
  await db.update(users).set({ role: "admin" }).where(eq(users.email, "admin@example.com"))
})
beforeEach(() => { m.headers = new Headers() })
afterAll(closeDb)

describe("accounts", () => {
  it("creates the customer profile with the account and stores no IP", async () => {
    expect((await db.select().from(customers).where(eq(customers.email, "dana@example.com")))[0])
      .toMatchObject({ first_name: "Dana", last_name: "Bat Levi", marketing_consent: true })
    expect((await db.select().from(sessions)).every((s) => s.ipAddress === null)).toBe(true)
  })

  it("doesn't let sign-up or profile updates grant the admin role", async () => {
    await authRequest("/sign-up/email", { name: "Eve", email: "eve@example.com", password: "password1", role: "admin" })
    const res = await getAuth().handler(new Request(`${ORIGIN}/api/auth/update-user`, {
      method: "POST", headers: { "Content-Type": "application/json", Origin: ORIGIN, cookie: customerCookie }, body: JSON.stringify({ role: "admin" }),
    }))
    expect(res.status).toBeGreaterThanOrEqual(400)
    const admins = await db.select({ email: users.email }).from(users).where(eq(users.role, "admin"))
    expect(admins).toEqual([{ email: "admin@example.com" }])
  })

  it("rejects a wrong password", async () => {
    expect((await authRequest("/sign-in/email", { email: "dana@example.com", password: "wrongpass1" })).status).toBe(401)
  })
})

describe("admin access", () => {
  const files = readdirSync("app/api", { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith("route.ts"))
  const adminOnly = files.filter((f) =>
    f.startsWith("admin/") || f.startsWith("upload") || f.startsWith("printify") || f.startsWith("products") ||
    f.startsWith("country-settings") || f.startsWith("site-settings"))
  const params = { id: crypto.randomUUID(), reviewId: crypto.randomUUID(), code: "il" }
  const isPublic = (file: string, method: string) =>
    method === "GET" && (file.startsWith("site-settings") || file.endsWith("reviews/route.ts"))

  it("covers the expected routes", () => expect(adminOnly.length).toBeGreaterThanOrEqual(14))

  it.each(adminOnly)("%s blocks guests and regular customers", async (file) => {
    const route = await import(/* @vite-ignore */ join(process.cwd(), "app/api", file))
    for (const method of ["GET", "POST", "PUT", "PATCH", "DELETE"]) {
      if (!route[method] || isPublic(file, method)) continue
      for (const cookie of ["", customerCookie]) {
        m.headers = new Headers(cookie ? { cookie } : {})
        const body = method === "GET" ? undefined : "{}"
        const res = await route[method](new NextRequest("http://localhost/x", { method, body }), { params: Promise.resolve(params) })
        expect(res.status, `${method} ${file}`).toBe(401)
      }
    }
  })

  it("lets the admin in", async () => {
    m.headers = new Headers({ cookie: adminCookie })
    const { GET, POST } = await import("@/app/api/admin/categories/route")
    expect((await GET()).status).toBe(200)
    const create = () => POST(new NextRequest("http://localhost/x", { method: "POST", body: JSON.stringify({ name: "חולצות" }) }))
    const res = await create()
    expect(res.status).toBe(201)
    expect((await res.json()).slug).toBe("חולצות")
    expect((await create()).status).toBe(409)
  })

  it("every admin page checks the role itself", () => {
    const pages = readdirSync("app/admin", { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith("page.tsx"))
    expect(pages.length).toBeGreaterThan(15)
    for (const page of pages) expect(readFileSync(join("app/admin", page), "utf8"), page).toContain("await requireAdminPage(")
  })
})

describe("products", () => {
  const variantsOf = (id: string) =>
    db.select().from(product_variants).where(eq(product_variants.product_id, id)).orderBy(asc(product_variants.position))

  it("keeps variant ids, prices and links when editing", async () => {
    const { product, variant } = await makeProduct({}, { printify_variant_id: "9", cost: 7 })
    const second = await updateProduct(product.id, {
      title: "Renamed", status: "active",
      variants: [{ title: "L", price: 30, inventory: 0 }, { id: variant.id, title: "M", price: 26.5, inventory: 3 }],
    })
    expect(second).toMatchObject({ title: "Renamed", slug: product.slug })
    const rows = await variantsOf(product.id)
    expect(rows.map((v) => v.title)).toEqual(["L", "M"])
    expect(rows[0].inventory).toBe(0)
    expect(rows[1]).toMatchObject({ id: variant.id, price: 26.5, printify_variant_id: "9", cost: 7 })

    await updateProduct(product.id, { title: "Renamed", variants: [{ id: rows[0].id, title: "L", price: 30 }] })
    expect((await variantsOf(product.id)).find((v) => v.id === variant.id)?.is_available).toBe(false)
  })

  it("rolls the whole edit back when one variant is wrong", async () => {
    const a = await makeProduct()
    const b = await makeProduct()
    await expect(updateProduct(a.product.id, {
      title: "Broken", variants: [{ id: a.variant.id, title: "M", price: 99 }, { id: b.variant.id, title: "X", price: 1 }],
    })).rejects.toThrow("Variant does not belong")
    expect((await db.select().from(products).where(eq(products.id, a.product.id)))[0].title).toBe(a.product.title)
    expect((await variantsOf(a.product.id))[0].price).toBe(25)
  })

  it("filters the storefront by country, search and category, and hides internal fields", async () => {
    const [category] = await db.insert(categories).values({ name: "Hats", slug: "hats" }).returning()
    await createProduct({ title: "כובע 100% ישראלי", status: "active", country_codes: ["il"], category_id: category.id, variants: [{ title: "One", price: 12.9 }] })
    const titles = async (f: object) => (await listActiveProducts(f)).map((p) => p.title)
    expect(await titles({ country: "il" })).toContain("כובע 100% ישראלי")
    expect(await titles({ country: "us" })).not.toContain("כובע 100% ישראלי")
    expect((await titles({ country: "us" })).length).toBeGreaterThan(0)
    expect(await titles({ search: "100%" })).toEqual(["כובע 100% ישראלי"])
    expect(await titles({ category: "hats" })).toHaveLength(1)
    expect(await titles({ category: "nope" })).toEqual([])
    const product = await getActiveProduct("כובע-100-ישראלי")
    expect(product?.variants?.[0]).toMatchObject({ price: 12.9 })
    expect(product?.variants?.[0]).not.toHaveProperty("cost")
    expect(product?.created_at).toMatch(/^\d{4}-\d\d-\d\dT.*Z$/)
  })
})
