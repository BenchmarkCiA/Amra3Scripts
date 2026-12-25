import { NextRequest, NextResponse } from "next/server"
import { asc } from "drizzle-orm"
import { db, isUniqueViolation } from "@/lib/db"
import { categories } from "@/lib/db/schema"
import { requireAdmin } from "@/lib/auth/requireAdmin"
import { slugify, slugOrFallback } from "@/lib/utils/slug"

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  return NextResponse.json(await db.select().from(categories).orderBy(asc(categories.position)))
}

export async function POST(request: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  try {
    const body = await request.json()
    if (typeof body.name !== "string" || !body.name.trim()) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 })
    }
    const slug = slugOrFallback(body.name, "category")
    const [category] = await db.insert(categories).values({
      name: body.name.trim(),
      slug: (typeof body.slug === "string" && slugify(body.slug)) || slug,
      description: body.description || null,
      image_url: body.image_url || null,
      position: Number(body.position) || 0,
      is_active: body.is_active ?? true,
    }).returning()
    return NextResponse.json(category, { status: 201 })
  } catch (err) {
    if (isUniqueViolation(err)) {
      return NextResponse.json({ error: "Another category already uses this slug" }, { status: 409 })
    }
    console.error("Create category error:", err)
    return NextResponse.json({ error: "Failed to create category" }, { status: 500 })
  }
}
