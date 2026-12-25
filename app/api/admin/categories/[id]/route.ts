import { NextRequest, NextResponse } from "next/server"
import { eq } from "drizzle-orm"
import { db, isUniqueViolation, isUuid } from "@/lib/db"
import { categories } from "@/lib/db/schema"
import { requireAdmin } from "@/lib/auth/requireAdmin"
import { slugify } from "@/lib/utils/slug"
import { safeHref } from "@/lib/utils/safeUrl"

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const { id } = await params
  const body = (await request.json()) as Record<string, unknown>
  // Whitelist editable fields
  const update: Partial<typeof categories.$inferInsert> = {}
  if (typeof body.name === "string") {
    if (!body.name.trim()) return NextResponse.json({ error: "Name is required" }, { status: 400 })
    update.name = body.name.trim()
  }
  if (typeof body.slug === "string" && body.slug.trim()) update.slug = slugify(body.slug)
  if ("description" in body) update.description = typeof body.description === "string" && body.description.trim() ? body.description : null
  if ("image_url" in body) {
    const url = typeof body.image_url === "string" ? body.image_url.trim() : ""
    if (url && !safeHref(url)) return NextResponse.json({ error: "Image URL must start with https://" }, { status: 400 })
    update.image_url = url || null
  }
  if ("position" in body) update.position = Number.isFinite(Number(body.position)) ? Number(body.position) : 0
  if ("is_active" in body) update.is_active = !!body.is_active

  if (!isUuid(id)) return NextResponse.json({ error: "Category not found" }, { status: 404 })
  if (!Object.keys(update).length) return NextResponse.json({ error: "Nothing to update" }, { status: 400 })
  try {
    const [category] = await db.update(categories).set(update).where(eq(categories.id, id)).returning()
    if (!category) return NextResponse.json({ error: "Category not found" }, { status: 404 })
    return NextResponse.json(category)
  } catch (err) {
    if (isUniqueViolation(err)) {
      return NextResponse.json({ error: "Another category already uses this slug" }, { status: 409 })
    }
    console.error("Update category error:", err)
    return NextResponse.json({ error: "Failed to update category" }, { status: 500 })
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
  if (isUuid(id)) await db.delete(categories).where(eq(categories.id, id))
  return NextResponse.json({ ok: true })
}
