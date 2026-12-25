import { NextRequest, NextResponse } from "next/server"
import { requireAdmin } from "@/lib/auth/requireAdmin"
import { db } from "@/lib/db"
import { country_settings } from "@/lib/db/schema"
import { isValidCountry } from "@/lib/countries"

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { code } = await params
  if (!isValidCountry(code)) {
    return NextResponse.json({ error: "Invalid country" }, { status: 400 })
  }

  try {
    const body = await request.json() as {
      content?: Record<string, string>
      seo?: Record<string, string>
    }

    const values = { content: body.content ?? {}, seo: body.seo ?? {} }
    await db.insert(country_settings)
      .values({ country_code: code, ...values })
      .onConflictDoUpdate({ target: country_settings.country_code, set: values })
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error("Country settings update error:", err)
    return NextResponse.json({ error: "Update failed" }, { status: 500 })
  }
}
