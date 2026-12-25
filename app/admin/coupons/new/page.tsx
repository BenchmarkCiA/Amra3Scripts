import { asc } from "drizzle-orm"
import { requireAdminPage } from "@/lib/auth/session"
import { db } from "@/lib/db"
import { categories, products } from "@/lib/db/schema"
import CouponForm from "@/components/admin/CouponForm"

export const dynamic = "force-dynamic"

export default async function NewCouponPage() {
  await requireAdminPage("/admin/coupons/new")
  const [productList, categoryList] = await Promise.all([
    db.select({ id: products.id, title: products.title }).from(products).orderBy(asc(products.title)),
    db.select({ id: categories.id, name: categories.name }).from(categories).orderBy(asc(categories.name)),
  ])

  return (
    <div className="p-8 max-w-3xl">
      <h1 className="text-2xl font-bold mb-8">New Coupon</h1>
      <CouponForm products={productList ?? []} categories={categoryList ?? []} />
    </div>
  )
}
