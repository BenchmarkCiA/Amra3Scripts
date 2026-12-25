import { desc, eq } from "drizzle-orm"
import { NextRequest, NextResponse } from "next/server"
import { requireAdmin } from "@/lib/auth/requireAdmin"
import { db, isUuid } from "@/lib/db"
import { contact_messages } from "@/lib/db/schema"
import { getSetting, setSetting } from "@/lib/db/settings"

// GET: fetch messages + settings + faqs
export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const [messages, settings, faqs] = await Promise.all([
    db.select().from(contact_messages).orderBy(desc(contact_messages.created_at)),
    getSetting("chat_settings"),
    getSetting("chat_faqs"),
  ])
  return NextResponse.json({ messages, settings: settings ?? {}, faqs: faqs ?? [] })
}

// PATCH: update settings or faqs
export async function PATCH(request: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json()
  try {
    if (body.type === "settings" && body.value && typeof body.value === "object") {
      await setSetting("chat_settings", body.value)
    } else if (body.type === "faqs" && Array.isArray(body.value)) {
      await setSetting("chat_faqs", body.value)
    } else if (body.type === "mark_read" && isUuid(body.id)) {
      await db.update(contact_messages).set({ is_read: true }).where(eq(contact_messages.id, body.id))
    } else {
      return NextResponse.json({ error: "Invalid update" }, { status: 400 })
    }
  } catch (err) {
    console.error("Admin chat update failed:", err)
    return NextResponse.json({ error: "Save failed" }, { status: 500 })
  }
  return NextResponse.json({ success: true })
}
