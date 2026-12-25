import { NextResponse } from "next/server"
import { getSetting } from "@/lib/db/settings"

// The coupon lives under its own key and is only returned by /api/popup/subscribe
export async function GET() {
  return NextResponse.json(
    (await getSetting("popup_settings")) ?? { enabled: false },
    { headers: { "Cache-Control": "no-store" } }
  )
}
