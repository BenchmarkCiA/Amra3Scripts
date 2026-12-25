import { requireAdminPage } from "@/lib/auth/session"
import CategoryForm from "@/components/admin/CategoryForm"

export const dynamic = "force-dynamic"

export default async function NewCategoryPage() {
  await requireAdminPage("/admin/categories/new")

  return (
    <div className="p-8 max-w-2xl">
      <h1 className="text-2xl font-bold mb-8">New Category</h1>
      <CategoryForm />
    </div>
  )
}
