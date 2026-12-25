import { NextRequest, NextResponse } from "next/server"
import { requireAdmin } from "@/lib/auth/requireAdmin"
import { isUniqueViolation } from "@/lib/db"
import { deleteProduct, ProductInputError, updateProduct } from "@/lib/products/save"

type Params = { params: Promise<{ id: string }> }

export async function PUT(request: NextRequest, { params }: Params) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await params
  try {
    const product = await updateProduct(id, await request.json())
    if (!product) return NextResponse.json({ error: "Product not found" }, { status: 404 })
    return NextResponse.json({ product })
  } catch (err) {
    if (err instanceof ProductInputError) return NextResponse.json({ error: err.message }, { status: 400 })
    if (isUniqueViolation(err)) {
      return NextResponse.json({ error: "Another product already uses this URL slug" }, { status: 409 })
    }
    console.error("Update product error:", err)
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 })
  }
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await params
  try {
    await deleteProduct(id)
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error("Delete product error:", err)
    return NextResponse.json({ error: "Failed to delete product" }, { status: 500 })
  }
}
