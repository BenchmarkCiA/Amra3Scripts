export const dynamic = "force-dynamic"

import { desc } from "drizzle-orm"
import { requireAdminPage } from "@/lib/auth/session"
import { db } from "@/lib/db"
import { contact_messages } from "@/lib/db/schema"
import { getSetting } from "@/lib/db/settings"
import ChatAdminPanel, { type ChatSettings, type FAQ } from "@/components/admin/ChatAdminPanel"

export default async function AdminChatPage() {
  await requireAdminPage("/admin/chat")
  const [settings, faqs, messages] = await Promise.all([
    getSetting<ChatSettings>("chat_settings"),
    getSetting<FAQ[]>("chat_faqs"),
    db.select().from(contact_messages).orderBy(desc(contact_messages.created_at)),
  ])

  return (
    <ChatAdminPanel
      initialSettings={settings ?? { enabled: false, position: "bottom-right", greeting: "Hi there! How can I help you?" }}
      initialFaqs={faqs ?? []}
      initialMessages={messages ?? []}
    />
  )
}
