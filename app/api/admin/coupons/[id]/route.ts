import { NextRequest, NextResponse } from "next/server"
import { eq } from "drizzle-orm"
import { db, isUniqueViolation, isUuid } from "@/lib/db"
import { coupons } from "@/lib/db/schema"
import { requireAdmin } from "@/lib/auth/requireAdmin"
import { sanitizeCouponInput } from "@/lib/coupons/input"

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const { id } = await params
  // Whitelisted fields only — uses_count, id etc. can't be overwritten
  const parsed = sanitizeCouponInput(await request.json(), true)
  if ("error" in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 })
  if (!isUuid(id)) return NextResponse.json({ error: "Coupon not found" }, { status: 404 })
  if (!Object.keys(parsed.data).length) return NextResponse.json({ error: "Nothing to update" }, { status: 400 })
  try {
    const [coupon] = await db.update(coupons).set(parsed.data).where(eq(coupons.id, id)).returning()
    if (!coupon) return NextResponse.json({ error: "Coupon not found" }, { status: 404 })
    return NextResponse.json(coupon)
  } catch (err) {
    if (isUniqueViolation(err)) {
      return NextResponse.json({ error: "A coupon with this code already exists" }, { status: 409 })
    }
    console.error("Update coupon error:", err)
    return NextResponse.json({ error: "Failed to update coupon" }, { status: 500 })
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const { id } = await params
  if (isUuid(id)) await db.delete(coupons).where(eq(coupons.id, id))
  return NextResponse.json({ ok: true })
}
