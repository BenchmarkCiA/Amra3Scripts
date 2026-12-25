import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { email_subscribers } from "@/lib/db/schema"
import { getPopupCoupon } from "@/lib/popup/settings"

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(req: NextRequest) {
  const { email, marketing_consent } = await req.json()

  if (typeof email !== "string" || email.length > 254 || !EMAIL_RE.test(email.trim())) {
    return NextResponse.json({ error: "Invalid email" }, { status: 400 })
  }

  const normalized = email.toLowerCase().trim()

  // Only store the address when the visitor consented to marketing
  if (marketing_consent) {
    try {
      await db.insert(email_subscribers).values({ email: normalized, source: "popup" }).onConflictDoNothing()
    } catch (error) {
      console.error("Popup subscribe failed:", error)
      return NextResponse.json({ error: "Subscription failed" }, { status: 500 })
    }
  }

  if (!marketing_consent) {
    return NextResponse.json({ success: true, coupon: null })
  }

  const coupon = (await getPopupCoupon()) || null
  return NextResponse.json({ success: true, coupon })
}
