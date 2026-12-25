import { NextResponse } from "next/server"
import { getSetting } from "@/lib/db/settings"

export async function GET() {
  const [settings, faqs] = await Promise.all([getSetting("chat_settings"), getSetting("chat_faqs")])

  return NextResponse.json({
    settings: settings ?? { enabled: false, position: "bottom-right", greeting: "Hi there! How can I help you?" },
    faqs: faqs ?? [],
  }, {
    headers: { "Cache-Control": "no-store" },
  })
}
