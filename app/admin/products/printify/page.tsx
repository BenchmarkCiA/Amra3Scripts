import PrintifySyncPanel from "@/components/admin/PrintifySyncPanel"
import { requireAdminPage } from "@/lib/auth/session"

export default async function PrintifySyncPage() {
  await requireAdminPage("/admin/products/printify")
  return <PrintifySyncPanel />
}
