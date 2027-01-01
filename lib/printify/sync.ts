import { printify } from "./client"
import { sql } from "drizzle-orm"
import { db } from "@/lib/db"
import { product_variants, products } from "@/lib/db/schema"
import { slugOrFallback } from "@/lib/utils/slug"

interface PrintifyVariant {
  id: number
  title: string
  sku: string
  cost: number
  price: number
  /** In stock at the print provider */
  is_available: boolean
  /** Chosen for sale by the merchant in Printify */
  is_enabled: boolean
  options: number[]
}

interface PrintifyProduct {
  id: string
  title: string
  description: string
  images: { src: string; position: number }[]
  variants: PrintifyVariant[]
  options: { name: string; values: { id: number; title: string }[] }[]
  tags: string[]
}

export async function syncPrintifyProducts(): Promise<{ synced: number; errors: number }> {
  const shopId = process.env.PRINTIFY_SHOP_ID
  if (!shopId) throw new Error("PRINTIFY_SHOP_ID not set")

  let synced = 0
  let errors = 0
  let page = 1

  while (true) {
    const data = await printify.get(`/shops/${shopId}/products.json?page=${page}&limit=50`)
    const remote: PrintifyProduct[] = data.data

    if (!remote?.length) break

    for (const p of remote) {
      try {
        const slug = slugOrFallback(p.title, "product")
        const images = p.images.map((img, i) => ({
          url: img.src,
          alt: p.title,
          position: i,
        }))

        const details = { title: p.title, description: p.description, images, tags: p.tags ?? [] }
        // Build option map: option_value_id -> title
        const optionMap: Record<number, { key: string; val: string }> = {}
        p.options.forEach((opt) => {
          opt.values.forEach((v) => {
            optionMap[v.id] = { key: opt.name.toLowerCase(), val: v.title }
          })
        })

        const variantRows = p.variants.map((v, position) => {
          const options: Record<string, string> = {}
          v.options.forEach((optId) => {
            const o = optionMap[optId]
            if (o) options[o.key] = o.val
          })
          return {
            printify_variant_id: String(v.id),
            title: v.title,
            sku: v.sku,
            price: v.price / 100,
            cost: v.cost / 100,
            options,
            position,
            is_available: v.is_available && v.is_enabled,
          }
        })

        await db.transaction(async (tx) => {
          // Existing products keep their admin-set status and slug (URLs/SEO stay stable)
          const [product] = await tx.insert(products)
            .values({ ...details, type: "printify", printify_id: p.id, slug, status: "active" })
            .onConflictDoUpdate({ target: products.printify_id, set: details })
            .returning({ id: products.id })
          if (!variantRows.length) return
          await tx.insert(product_variants)
            .values(variantRows.map((v) => ({ ...v, product_id: product.id })))
            .onConflictDoUpdate({
              target: [product_variants.product_id, product_variants.printify_variant_id],
              set: {
                title: sql`excluded.title`, sku: sql`excluded.sku`, price: sql`excluded.price`, cost: sql`excluded.cost`,
                options: sql`excluded.options`, position: sql`excluded.position`, is_available: sql`excluded.is_available`,
              },
            })
        })

        synced++
      } catch (err) {
        console.error(`Failed to sync product ${p.id}:`, err)
        errors++
      }
    }

    if (remote.length < 50) break
    page++
  }

  return { synced, errors }
}
