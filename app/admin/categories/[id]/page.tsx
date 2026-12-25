import { notFound } from "next/navigation"
import { eq } from "drizzle-orm"
import { requireAdminPage } from "@/lib/auth/session"
import { db, isUuid } from "@/lib/db"
import { categories } from "@/lib/db/schema"
import CategoryForm from "@/components/admin/CategoryForm"

export const dynamic = "force-dynamic"

export default async function EditCategoryPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  await requireAdminPage(`/admin/categories/${id}`)

  const [category] = isUuid(id) ? await db.select().from(categories).where(eq(categories.id, id)) : []
  if (!category) notFound()

  return (
    <div className="p-8 max-w-2xl">
      <h1 className="text-2xl font-bold mb-8">Edit Category</h1>
      <CategoryForm category={category} />
    </div>
  )
}
