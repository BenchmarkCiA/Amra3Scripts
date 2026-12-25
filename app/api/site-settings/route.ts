import { inArray } from "drizzle-orm"
import { NextRequest, NextResponse } from "next/server"
import { requireAdmin } from "@/lib/auth/requireAdmin"
import { db } from "@/lib/db"
import { site_settings } from "@/lib/db/schema"
import { setSetting } from "@/lib/db/settings"

// Only keys that are safe for every visitor to read
const PUBLIC_KEYS = ["social_links"]

export async function GET() {
  try {
    const rows = await db.select().from(site_settings).where(inArray(site_settings.key, PUBLIC_KEYS))
    return NextResponse.json(Object.fromEntries(rows.map((r) => [r.key, r.value])))
  } catch {
    return NextResponse.json({})
  }
}

export async function PATCH(request: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const { key, value } = await request.json()
    if (!PUBLIC_KEYS.includes(key) || !value || typeof value !== "object") {
      return NextResponse.json({ error: "Invalid setting" }, { status: 400 })
    }
    await setSetting(key, value)
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error("Site settings update error:", err)
    return NextResponse.json({ error: "Update failed" }, { status: 500 })
  }
}
