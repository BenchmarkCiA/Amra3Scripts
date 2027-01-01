import { cache } from "react"
import { notFound } from "next/navigation"
import { getActiveProduct, listReviews } from "@/lib/products/queries"
import ProductGallery from "@/components/store/ProductGallery"
import ProductVariants from "@/components/store/ProductVariants"
import { ReviewSummary } from "@/components/store/ProductReviews"
import ProductReviews from "@/components/store/ProductReviews"
import ProductTrustBadges from "@/components/store/ProductTrustBadges"
import { MAX_TEXT } from "@/lib/storefront/copy"
import type { Metadata } from "next"

// Shared by the page and its metadata; browsers send Hebrew slugs percent-encoded
const loadProduct = cache((slug: string) => getActiveProduct(decodeURIComponent(slug)))

interface Props {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ text?: string | string[] }>
}

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const { slug } = await params
  const product = await loadProduct(slug)
  if (!product) return {}

  const { images } = product
  return {
    title: product.seo_title || product.title,
    description: product.seo_description || product.description?.slice(0, 160),
    openGraph: {
      images: images[0]?.url ? [images[0].url] : [],
    },
  }
}

export default async function ProductPage({ params, searchParams }: Props) {
  const { slug } = await params
  const { text } = await searchParams
  const product = await loadProduct(slug)
  if (!product) notFound()

  const productReviews = await listReviews(product.id)

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="grid md:grid-cols-2 gap-12">
        <ProductGallery images={product.images} title={product.title} />

        <div className="flex flex-col gap-6">
          {product.category && (
            <a
              href={`/products?category=${product.category.slug}`}
              className="text-sm text-accent hover:underline"
            >
              {product.category.name}
            </a>
          )}

          <ReviewSummary productId={product.id} initialReviews={productReviews} />

          <h1 className="text-3xl font-bold">{product.title}</h1>

          {product.description && (
            <p className="text-muted-foreground leading-relaxed">
              {product.description}
            </p>
          )}

          <ProductVariants
            product={product}
            initialText={typeof text === "string" ? text.slice(0, MAX_TEXT) : ""}
          />

          <ProductTrustBadges limitedTimeLabel={product.limited_time_label} />
        </div>
      </div>

      <ProductReviews productId={product.id} initialReviews={productReviews} />
    </div>
  )
}
