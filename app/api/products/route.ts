import { NextRequest, NextResponse } from "next/server"
import { requireAdmin } from "@/lib/auth/requireAdmin"
import { isUniqueViolation } from "@/lib/db"
import { createProduct, ProductInputError } from "@/lib/products/save"

export async function POST(request: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    return NextResponse.json({ product: await createProduct(await request.json()) }, { status: 201 })
  } catch (err) {
    if (err instanceof ProductInputError) return NextResponse.json({ error: err.message }, { status: 400 })
    if (isUniqueViolation(err)) {
      return NextResponse.json({ error: "A product with this title already exists" }, { status: 409 })
    }
    console.error("Create product error:", err)
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 })
  }
}
