import { desc, eq } from "drizzle-orm"
import { NextRequest, NextResponse } from "next/server"
import { requireAdmin } from "@/lib/auth/requireAdmin"
import { db, isUuid } from "@/lib/db"
import { product_reviews } from "@/lib/db/schema"
import { parseReview } from "@/lib/products/reviews"

type Params = { params: Promise<{ id: string }> }

// Public: fetch reviews for a product
export async function GET(_req: NextRequest, { params }: Params) {
  const { id } = await params
  if (!isUuid(id)) return NextResponse.json([])
  return NextResponse.json(
    await db.select().from(product_reviews)
      .where(eq(product_reviews.product_id, id))
      .orderBy(desc(product_reviews.created_at))
  )
}

// Admin: create a review
export async function POST(req: NextRequest, { params }: Params) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const { id } = await params
  const parsed = parseReview(await req.json())
  if ("error" in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 })
  if (!isUuid(id)) return NextResponse.json({ error: "Product not found" }, { status: 404 })

  const [review] = await db.insert(product_reviews).values({ product_id: id, ...parsed.review }).returning()
  return NextResponse.json(review, { status: 201 })
}
