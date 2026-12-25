import { notFound } from "next/navigation"
import { asc, eq } from "drizzle-orm"
import { requireAdminPage } from "@/lib/auth/session"
import { db, isUuid } from "@/lib/db"
import { categories, coupons, products } from "@/lib/db/schema"
import CouponForm from "@/components/admin/CouponForm"

export const dynamic = "force-dynamic"

export default async function EditCouponPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  await requireAdminPage(`/admin/coupons/${id}`)
  if (!isUuid(id)) notFound()

  const [[coupon], productList, categoryList] = await Promise.all([
    db.select().from(coupons).where(eq(coupons.id, id)),
    db.select({ id: products.id, title: products.title }).from(products).orderBy(asc(products.title)),
    db.select({ id: categories.id, name: categories.name }).from(categories).orderBy(asc(categories.name)),
  ])
  if (!coupon) notFound()

  return (
    <div className="p-8 max-w-3xl">
      <h1 className="text-2xl font-bold mb-8">Edit Coupon</h1>
      <CouponForm coupon={coupon} products={productList ?? []} categories={categoryList ?? []} />
    </div>
  )
}
