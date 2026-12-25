export const dynamic = "force-dynamic"

import ProductForm from "@/components/admin/ProductForm"
import { asc, eq } from "drizzle-orm"
import { requireAdminPage } from "@/lib/auth/session"
import { db } from "@/lib/db"
import { categories } from "@/lib/db/schema"

export default async function NewProductPage() {
  await requireAdminPage("/admin/products/new")
  const categoryList = await db.select({ id: categories.id, name: categories.name }).from(categories)
    .where(eq(categories.is_active, true)).orderBy(asc(categories.name))

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold mb-8">Add Product</h1>
      <ProductForm categories={categoryList} />
    </div>
  )
}
