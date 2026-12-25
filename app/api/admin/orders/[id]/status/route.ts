import { NextRequest, NextResponse } from "next/server"
import { eq } from "drizzle-orm"
import { db, isUuid } from "@/lib/db"
import { orders } from "@/lib/db/schema"
import { requireAdmin } from "@/lib/auth/requireAdmin"

type Params = { params: Promise<{ id: string }> }

export async function PATCH(request: NextRequest, { params }: Params) {
  const user = await requireAdmin()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { id } = await params
  const { customer_status } = await request.json()

  const validStatuses = ["in_preparation", "in_delivery", "waiting_for_pickup", "picked_up", null]
  if (!validStatuses.includes(customer_status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 })
  }

  const updated = isUuid(id)
    ? await db.update(orders).set({ customer_status }).where(eq(orders.id, id)).returning({ id: orders.id })
    : []
  if (!updated.length) return NextResponse.json({ error: "Order not found" }, { status: 404 })
  return NextResponse.json({ success: true })
}
