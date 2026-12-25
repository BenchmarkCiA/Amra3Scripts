import { and, eq, notInArray } from "drizzle-orm"
import { db, isUuid } from "@/lib/db"
import { product_variants, products } from "@/lib/db/schema"
import { slugify, slugOrFallback } from "@/lib/utils/slug"
import type { ProductStatus } from "@/types"
import { normalizeVariants, type VariantInput } from "./variants"

const STATUSES: ProductStatus[] = ["draft", "active", "archived"]
const text = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null)

export class ProductInputError extends Error {}

/** Validates the admin product form. Everything is checked before anything is written. */
function parseProduct(body: Record<string, unknown>) {
  const title = text(body.title)
  if (!title) throw new ProductInputError("Title is required")
  const status = (body.status || "draft") as ProductStatus
  if (!STATUSES.includes(status)) throw new ProductInputError("Invalid status")
  if (body.category_id && !isUuid(body.category_id)) throw new ProductInputError("Invalid category")
  const parsed = normalizeVariants(body.variants)
  if ("error" in parsed) throw new ProductInputError(parsed.error)

  const country_codes = Array.isArray(body.country_codes) && body.country_codes.length ? body.country_codes : null
  return {
    variants: parsed.variants,
    fields: {
      title,
      status,
      description: text(body.description),
      category_id: (body.category_id as string) || null,
      tags: Array.isArray(body.tags) ? body.tags : [],
      is_featured: body.is_featured === true,
      images: Array.isArray(body.images) ? body.images : [],
      seo_title: text(body.seo_title),
      seo_description: text(body.seo_description),
      country_codes,
      allow_personalization: body.allow_personalization === true,
      limited_time_label: text(body.limited_time_label),
    },
  }
}

const variantFields = ({ id: _id, ...fields }: VariantInput, position: number) => {
  void _id
  return { ...fields, position, is_available: true }
}

export async function createProduct(body: Record<string, unknown>) {
  const { fields, variants } = parseProduct(body)
  return db.transaction(async (tx) => {
    const [product] = await tx.insert(products)
      .values({ ...fields, type: "manual", slug: slugOrFallback(fields.title, "product") })
      .returning()
    await tx.insert(product_variants)
      .values(variants.map((v, i) => ({ ...variantFields(v, i), product_id: product.id })))
    return product
  })
}

/** Returns null when the product doesn't exist. */
export async function updateProduct(id: string, body: Record<string, unknown>) {
  if (!isUuid(id)) return null
  const { fields, variants } = parseProduct(body)
  // The slug stays stable (URLs/SEO) unless one is explicitly provided
  const slug = typeof body.slug === "string" ? slugify(body.slug) : ""

  return db.transaction(async (tx) => {
    const [product] = await tx.update(products)
      .set({ ...fields, ...(slug ? { slug } : {}) })
      .where(eq(products.id, id))
      .returning()
    if (!product) return null

    // Variants are updated in place so ids (carts, order history, Printify links) survive edits
    const kept: string[] = []
    for (const [i, v] of variants.entries()) {
      if (!v.id) continue
      const updated = isUuid(v.id)
        ? await tx.update(product_variants).set(variantFields(v, i))
            .where(and(eq(product_variants.id, v.id), eq(product_variants.product_id, id)))
            .returning({ id: product_variants.id })
        : []
      if (!updated.length) throw new ProductInputError("Variant does not belong to this product")
      kept.push(v.id)
    }

    // Removed variants are hidden, not deleted, because past orders reference them
    await tx.update(product_variants).set({ is_available: false }).where(and(
      eq(product_variants.product_id, id),
      kept.length ? notInArray(product_variants.id, kept) : undefined,
    ))

    const added = variants.flatMap((v, i) => (v.id ? [] : [{ ...variantFields(v, i), product_id: id }]))
    if (added.length) await tx.insert(product_variants).values(added)

    return product
  })
}

export async function deleteProduct(id: string) {
  if (isUuid(id)) await db.delete(products).where(eq(products.id, id))
}
