import { NextResponse } from "next/server"
import { getUser } from "@/lib/auth/session"
import { listCustomerOrders } from "@/lib/orders/queries"

export async function GET() {
  const user = await getUser()
  if (!user) return NextResponse.json({ orders: [] }, { status: 401 })
  return NextResponse.json({ orders: await listCustomerOrders(user.id, 5) })
}
