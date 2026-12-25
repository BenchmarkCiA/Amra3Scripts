import { put } from "@vercel/blob"
import { eq } from "drizzle-orm"
import { NextRequest, NextResponse } from "next/server"
import { requireAdmin } from "@/lib/auth/requireAdmin"
import { db } from "@/lib/db"
import { country_settings } from "@/lib/db/schema"
import { isValidCountry } from "@/lib/countries"
import { checkImageUpload } from "@/lib/utils/imageUpload"

export async function POST(request: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const formData = await request.formData()
    const file = formData.get("file") as File
    const countryCode = formData.get("country_code") as string

    const check = checkImageUpload(file)
    if ("error" in check) return NextResponse.json({ error: check.error }, { status: 400 })
    if (!countryCode || !isValidCountry(countryCode)) {
      return NextResponse.json({ error: "Invalid country code" }, { status: 400 })
    }

    const blob = await put(`campaign/${countryCode}-${crypto.randomUUID()}.${check.ext}`, file, {
      access: "public",
      contentType: check.type,
    })
    await db.insert(country_settings)
      .values({ country_code: countryCode, hero_image_url: blob.url })
      .onConflictDoUpdate({ target: country_settings.country_code, set: { hero_image_url: blob.url } })

    return NextResponse.json({ url: blob.url })
  } catch (err) {
    console.error("Campaign upload error:", err)
    return NextResponse.json({ error: "Upload failed" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const { countryCode } = (await request.json()) as { countryCode: string }
    if (!countryCode || !isValidCountry(countryCode)) {
      return NextResponse.json({ error: "Invalid country code" }, { status: 400 })
    }

    await db.update(country_settings).set({ hero_image_url: null }).where(eq(country_settings.country_code, countryCode))
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error("Campaign delete error:", err)
    return NextResponse.json({ error: "Delete failed" }, { status: 500 })
  }
}
