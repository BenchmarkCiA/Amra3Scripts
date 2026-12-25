export const dynamic = "force-dynamic"

import { notFound } from "next/navigation"
import Link from "next/link"
import { ChevronLeft } from "lucide-react"
import { asc, desc, eq } from "drizzle-orm"
import { requireAdminPage } from "@/lib/auth/session"
import { db, isUuid } from "@/lib/db"
import { categories, product_reviews, product_variants, products } from "@/lib/db/schema"
import ProductForm from "@/components/admin/ProductForm"
import ProductReviewsPanel from "@/components/admin/ProductReviewsPanel"

type Props = { params: Promise<{ id: string }> }

export default async function EditProductPage({ params }: Props) {
  const { id } = await params
  await requireAdminPage(`/admin/products/${id}`)
  if (!isUuid(id)) notFound()

  const [product, categoryList, reviews] = await Promise.all([
    db.query.products.findFirst({
      where: eq(products.id, id),
      with: {
        // Hidden (removed) variants stay in the DB for order history but not in the editor
        variants: { where: eq(product_variants.is_available, true), orderBy: asc(product_variants.position) },
      },
    }),
    db.select({ id: categories.id, name: categories.name }).from(categories).orderBy(asc(categories.name)),
    db.select().from(product_reviews).where(eq(product_reviews.product_id, id)).orderBy(desc(product_reviews.created_at)),
  ])

  if (!product) notFound()

  return (
    <div className="max-w-3xl flex flex-col gap-8">
      <div className="flex items-center gap-3">
        <Link
          href="/admin/products"
          className="text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-2xl font-bold">Edit Product</h1>
      </div>
      <ProductForm
        categories={categoryList}
        product={{ ...product, images: product.images.map(({ url, alt }) => ({ url, alt: alt ?? "" })) }}
      />
      <ProductReviewsPanel productId={product.id} initialReviews={reviews} />
    </div>
  )
}
