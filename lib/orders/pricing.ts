import { inArray } from "drizzle-orm"
import { db, isUuid } from "@/lib/db"
import { product_variants } from "@/lib/db/schema"

export const MAX_QTY_PER_LINE = 20
export const MAX_LINES = 50

export interface RequestedItem {
  product_id: string
  variant_id: string
  quantity: number
  customText?: string
}

export interface PricedLine {
  product_id: string
  variant_id: string
  quantity: number
  custom_text: string | null
  unit_price: number
  title: string
  variant_title: string
  sku: string | null
  image_url: string | null
  product_type: "printify" | "manual"
  category_id: string | null
  printify_product_id: string | null
  printify_variant_id: string | null
}

export class PricingError extends Error {}

/** Validates raw client input. Never trusts client-supplied prices or titles. */
export function parseRequestedItems(raw: unknown): RequestedItem[] {
  if (!Array.isArray(raw) || raw.length === 0) throw new PricingError("Your cart is empty")
  if (raw.length > MAX_LINES) throw new PricingError("Too many items in cart")
  return raw.map((r) => {
    const item = r as Record<string, unknown>
    const quantity = Number(item.quantity)
    if (!isUuid(item.variant_id) || !isUuid(item.product_id)) {
      throw new PricingError("Invalid cart item")
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QTY_PER_LINE) {
      throw new PricingError(`Quantity must be between 1 and ${MAX_QTY_PER_LINE}`)
    }
    const customText = typeof item.customText === "string" ? item.customText.trim().slice(0, 22) : undefined
    return { product_id: item.product_id, variant_id: item.variant_id, quantity, customText: customText || undefined }
  })
}

/** Looks up authoritative prices and product data for each requested line. */
export async function priceItems(items: RequestedItem[]): Promise<PricedLine[]> {
  const ids = [...new Set(items.map((i) => i.variant_id))]
  const variants = await db.query.product_variants.findMany({
    where: inArray(product_variants.id, ids),
    with: { product: true },
  })
  const byId = new Map(variants.map((v) => [v.id, v]))

  return items.map((item) => {
    const v = byId.get(item.variant_id)
    if (!v || v.product_id !== item.product_id) {
      throw new PricingError("An item in your cart is no longer available")
    }
    if (!v.is_available || v.product.status !== "active") {
      throw new PricingError(`"${v.product.title}" is no longer available`)
    }
    if (v.inventory >= 0 && v.inventory < item.quantity) {
      throw new PricingError(`Only ${v.inventory} left of "${v.product.title}"`)
    }
    if (!(v.price > 0)) throw new PricingError("Invalid product price")

    return {
      product_id: v.product_id,
      variant_id: v.id,
      quantity: item.quantity,
      custom_text: v.product.allow_personalization ? item.customText ?? null : null,
      unit_price: v.price,
      title: v.product.title,
      variant_title: v.title,
      sku: v.sku,
      image_url: v.product.images[0]?.url ?? null,
      product_type: v.product.type,
      category_id: v.product.category_id,
      printify_product_id: v.product.printify_id,
      printify_variant_id: v.printify_variant_id,
    }
  })
}
