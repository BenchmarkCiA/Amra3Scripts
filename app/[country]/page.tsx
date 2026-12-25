export const dynamic = "force-dynamic"

import { cache } from "react"
import { eq } from "drizzle-orm"
import { redirect } from "next/navigation"
import type { Metadata } from "next"
import { COUNTRIES, isValidCountry } from "@/lib/countries"
import { db } from "@/lib/db"
import { country_settings } from "@/lib/db/schema"
import { getSetting } from "@/lib/db/settings"
import { listActiveCategories, listActiveProducts } from "@/lib/products/queries"
import CountryStorefront from "@/components/store/CountryStorefront"
import type { SocialLinks } from "@/components/store/SocialIcons"

// Shared by the page and its metadata
const loadCountrySettings = cache(async (code: string) => {
  const [settings] = await db.select().from(country_settings).where(eq(country_settings.country_code, code))
  return settings ?? null
})

export async function generateMetadata({
  params,
}: {
  params: Promise<{ country: string }>
}): Promise<Metadata> {
  const { country: countryParam } = await params
  const code = countryParam.toLowerCase()
  if (!isValidCountry(code)) return {}

  const country = COUNTRIES[code]
  const seo = (await loadCountrySettings(code))?.seo
  const isHe = code === "il"
  const defaultTitle = isHe
    ? `קולקציית ${country.nameHe} | עוצמה`
    : `${country.nameEn} Collection | OTZMA`
  const defaultDescription = isHe
    ? `הלבשה וציוד עם כיתוב אישי עבור ${country.nameHe}. הזהות שלך, בגוף ראשון.`
    : `Premium personalized apparel and gear for ${country.nameEn}. Your roots, your text, delivered to your door.`

  return {
    title: seo?.metaTitle || defaultTitle,
    description: seo?.metaDescription || defaultDescription,
  }
}

export default async function CountryPage({
  params,
}: {
  params: Promise<{ country: string }>
}) {
  const { country: countryParam } = await params
  const code = countryParam.toLowerCase()

  if (!isValidCountry(code)) {
    redirect("/")
  }

  const [products, settings, socialLinks, categories] = await Promise.all([
    listActiveProducts({ country: code }),
    loadCountrySettings(code),
    getSetting<SocialLinks>("social_links"),
    listActiveCategories(),
  ])

  return (
    <CountryStorefront
      country={COUNTRIES[code]}
      products={products}
      heroImageUrl={settings?.hero_image_url ?? null}
      contentOverrides={settings?.content ?? null}
      socialLinks={socialLinks}
      categories={categories}
    />
  )
}
