import { NextRequest, NextResponse } from "next/server"
import { desc } from "drizzle-orm"
import { db, isUniqueViolation } from "@/lib/db"
import { coupons } from "@/lib/db/schema"
import { requireAdmin } from "@/lib/auth/requireAdmin"
import { sanitizeCouponInput } from "@/lib/coupons/input"

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  return NextResponse.json(await db.select().from(coupons).orderBy(desc(coupons.created_at)))
}

export async function POST(request: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  try {
    const parsed = sanitizeCouponInput(await request.json())
    if ("error" in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 })
    const [coupon] = await db.insert(coupons).values(parsed.data as typeof coupons.$inferInsert).returning()
    return NextResponse.json(coupon, { status: 201 })
  } catch (err) {
    if (isUniqueViolation(err)) {
      return NextResponse.json({ error: "A coupon with this code already exists" }, { status: 409 })
    }
    console.error("Create coupon error:", err)
    return NextResponse.json({ error: "Failed to create coupon" }, { status: 500 })
  }
}
