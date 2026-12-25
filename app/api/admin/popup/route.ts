import { NextRequest, NextResponse } from "next/server"
import { requireAdmin } from "@/lib/auth/requireAdmin"
import { getSetting, setSetting } from "@/lib/db/settings"
import { getPopupCoupon, sanitizePopupSettings } from "@/lib/popup/settings"

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const settings = await getSetting<Record<string, unknown>>("popup_settings")
  return NextResponse.json({ ...(settings ?? { enabled: false }), coupon_code: await getPopupCoupon() })
}

export async function PATCH(req: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = (await req.json()) as Record<string, unknown>
  let clean: Record<string, unknown>
  try {
    clean = sanitizePopupSettings(body)
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 })
  }

  try {
    const merged = { ...(await getSetting<Record<string, unknown>>("popup_settings")), ...clean }
    await setSetting("popup_settings", merged)
    if (typeof body.coupon_code === "string") {
      await setSetting("popup_coupon", { code: body.coupon_code.toUpperCase().trim().slice(0, 64) })
    }
    return NextResponse.json({ ok: true, settings: { ...merged, coupon_code: await getPopupCoupon() } })
  } catch (err) {
    console.error("Popup settings update failed:", err)
    return NextResponse.json({ error: "Save failed" }, { status: 500 })
  }
}
