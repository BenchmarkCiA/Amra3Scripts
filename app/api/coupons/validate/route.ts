import { NextRequest, NextResponse } from "next/server"
import { parseRequestedItems, priceItems, PricingError } from "@/lib/orders/pricing"
import { evaluateCoupon } from "@/lib/coupons/calculate"
import { findCoupon } from "@/lib/coupons/find"

export async function POST(request: NextRequest) {
  try {
    const { code, items } = await request.json()
    if (typeof code !== "string" || !code.trim()) {
      return NextResponse.json({ valid: false, message: "Please enter a coupon code" })
    }

    const lines = await priceItems(parseRequestedItems(items))
    const coupon = await findCoupon(code)
    const result = evaluateCoupon(coupon, lines)
    if (!coupon || !result.valid) return NextResponse.json({ valid: false, message: result.valid ? "Coupon not found" : result.message })

    return NextResponse.json({
      valid: true,
      code: result.code,
      type: coupon.type,
      value: coupon.value,
      discount_amount: result.discount,
    })
  } catch (err) {
    if (err instanceof PricingError) return NextResponse.json({ valid: false, message: err.message })
    console.error("Coupon validation error:", err)
    return NextResponse.json({ valid: false, message: "Validation failed" })
  }
}
