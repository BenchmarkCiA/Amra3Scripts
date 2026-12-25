import { eq } from "drizzle-orm"
import { NextRequest, NextResponse } from "next/server"
import { db, isUuid } from "@/lib/db"
import { product_variants } from "@/lib/db/schema"

export async function POST(request: NextRequest) {
  try {
    const { product_id, variant_id, quantity } = await request.json()

    if (!isUuid(product_id) || !isUuid(variant_id) || !quantity) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 })
    }

    const variant = await db.query.product_variants.findFirst({
      where: eq(product_variants.id, variant_id),
      with: { product: { columns: { title: true, images: true, status: true } } },
    })

    if (!variant || variant.product_id !== product_id || !variant.is_available || variant.product.status !== "active") {
      return NextResponse.json({ error: "This item is no longer available" }, { status: 404 })
    }
    if (variant.inventory === 0) {
      return NextResponse.json({ error: "This item is sold out" }, { status: 409 })
    }

    return NextResponse.json({
      item: {
        product_id,
        variant_id,
        quantity,
        title: variant.product.title,
        variant_title: variant.title,
        price: variant.price,
        image_url: variant.product.images[0]?.url ?? null,
      },
    })
  } catch (err) {
    console.error("Cart error:", err)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}
