import { and, asc, desc, eq, ilike, isNull, or, sql, type SQL } from "drizzle-orm"
import { db } from "@/lib/db"
import { categories, product_reviews, product_variants, products } from "@/lib/db/schema"
import type { HomeProduct, Product } from "@/types"

/** Products sold in a country: listed for it, or not limited to any country. */
export const soldIn = (country: string): SQL =>
  or(isNull(products.country_codes), sql`${products.country_codes} @> ${JSON.stringify([country])}::jsonb`)!

const withDetails = {
  variants: { where: eq(product_variants.is_available, true), orderBy: asc(product_variants.position) },
  category: true,
} as const

/** Internal columns such as cost must not reach the browser. */
function toPublic<V extends { cost: number | null }, P extends { variants: V[] }>(product: P) {
  return {
    ...product,
    variants: product.variants.map(({ cost: _cost, ...v }) => { void _cost; return v }),
  } as unknown as Product
}

export async function listActiveProducts(filter: { country?: string; category?: string; search?: string } = {}) {
  const conditions: SQL[] = [eq(products.status, "active")]
  if (filter.country) conditions.push(soldIn(filter.country))
  if (filter.search) conditions.push(ilike(products.title, `%${filter.search.replace(/[\\%_]/g, "\\$&")}%`))
  if (filter.category) {
    const [category] = await db.select({ id: categories.id }).from(categories).where(eq(categories.slug, filter.category))
    if (!category) return []
    conditions.push(eq(products.category_id, category.id))
  }
  const rows = await db.query.products.findMany({
    where: and(...conditions),
    orderBy: desc(products.created_at),
    with: withDetails,
  })
  return rows.map(toPublic)
}

/**
 * What a homepage card needs, and nothing more: synced products can have hundreds
 * of variants, and everything passed to the page is downloaded by the shopper.
 */
export async function listHomeProducts(country: string): Promise<HomeProduct[]> {
  const rows = await db
    .select({
      id: products.id,
      title: products.title,
      slug: products.slug,
      images: products.images,
      allow_personalization: products.allow_personalization,
      category_slug: categories.slug,
      price: sql<number | null>`min(${product_variants.price})`.mapWith(Number),
    })
    .from(products)
    .leftJoin(categories, eq(categories.id, products.category_id))
    .leftJoin(product_variants, and(eq(product_variants.product_id, products.id), eq(product_variants.is_available, true)))
    .where(and(eq(products.status, "active"), soldIn(country)))
    .groupBy(products.id, categories.slug)
    .orderBy(desc(products.created_at))
  return rows.map(({ images, ...row }) => ({ ...row, image: images?.[0] ?? null }))
}

export async function getActiveProduct(slug: string) {
  const row = await db.query.products.findFirst({
    where: and(eq(products.slug, slug), eq(products.status, "active")),
    with: withDetails,
  })
  return row ? toPublic(row) : null
}

export const listActiveCategories = () =>
  db.select().from(categories).where(eq(categories.is_active, true)).orderBy(asc(categories.position))

export const listReviews = (productId: string) =>
  db.select().from(product_reviews).where(eq(product_reviews.product_id, productId)).orderBy(desc(product_reviews.created_at))
