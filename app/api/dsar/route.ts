import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { dsar_requests } from "@/lib/db/schema"

const VALID_TYPES = ["access", "delete", "correct", "opt_out"] as const

export async function POST(req: NextRequest) {
  try {
    const { request_type, email, details } = await req.json()

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Valid email is required" }, { status: 400 })
    }
    if (!VALID_TYPES.includes(request_type)) {
      return NextResponse.json({ error: "Invalid request type" }, { status: 400 })
    }

    await db.insert(dsar_requests).values({
      request_type,
      email: email.trim().toLowerCase(),
      details: String(details ?? "").slice(0, 2000),
    })
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: "Failed to submit request" }, { status: 500 })
  }
}
