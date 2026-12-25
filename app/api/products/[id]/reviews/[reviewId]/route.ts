import { and, eq } from "drizzle-orm"
import { NextRequest, NextResponse } from "next/server"
import { requireAdmin } from "@/lib/auth/requireAdmin"
import { db, isUuid } from "@/lib/db"
import { product_reviews } from "@/lib/db/schema"
import { parseReview } from "@/lib/products/reviews"

type Params = { params: Promise<{ id: string; reviewId: string }> }

const notFound = () => NextResponse.json({ error: "Review not found" }, { status: 404 })
const target = (id: string, reviewId: string) =>
  and(eq(product_reviews.id, reviewId), eq(product_reviews.product_id, id))

// Admin: update a review
export async function PATCH(req: NextRequest, { params }: Params) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const { id, reviewId } = await params
  const parsed = parseReview(await req.json())
  if ("error" in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 })
  if (!isUuid(id) || !isUuid(reviewId)) return notFound()

  const [review] = await db.update(product_reviews).set(parsed.review).where(target(id, reviewId)).returning()
  return review ? NextResponse.json(review) : notFound()
}

// Admin: delete a review
export async function DELETE(_req: NextRequest, { params }: Params) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const { id, reviewId } = await params
  if (!isUuid(id) || !isUuid(reviewId)) return notFound()
  await db.delete(product_reviews).where(target(id, reviewId))
  return NextResponse.json({ ok: true })
}
