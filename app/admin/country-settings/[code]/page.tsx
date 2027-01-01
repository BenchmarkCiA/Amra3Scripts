export const dynamic = "force-dynamic"

import { notFound } from "next/navigation"
import Link from "next/link"
import { ChevronLeft } from "lucide-react"
import { eq } from "drizzle-orm"
import { requireAdminPage } from "@/lib/auth/session"
import { db } from "@/lib/db"
import { country_settings } from "@/lib/db/schema"
import { COUNTRIES, isValidCountry } from "@/lib/countries"
import { defaultContent } from "@/lib/storefront/copy"
import CountryImageCard from "@/components/admin/CountryImageCard"
import CountryContentForm from "@/components/admin/CountryContentForm"

export default async function CountrySettingsDetailPage({
  params,
}: {
  params: Promise<{ code: string }>
}) {
  const { code } = await params
  await requireAdminPage(`/admin/country-settings/${code}`)
  if (!isValidCountry(code)) notFound()

  const country = COUNTRIES[code]
  const [data] = await db.select().from(country_settings).where(eq(country_settings.country_code, code))

  const isHe = code === "il"

  const defaults = {
    ...defaultContent(country),
    ...(isHe
      ? {
          defaultMetaTitle: `קולקציית ${country.nameHe} | עוצמה`,
          defaultMetaDescription: `הלבשה וציוד עם כיתוב אישי עבור ${country.nameHe}. הזהות שלך, בגוף ראשון.`,
        }
      : {
          defaultMetaTitle: `${country.nameEn} Collection | OTZMA`,
          defaultMetaDescription: `Premium personalized apparel and gear for ${country.nameEn}. Your roots, your text, delivered to your door.`,
        }),
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-8">
        <Link
          href="/admin/country-settings"
          className="text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </Link>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`https://flagcdn.com/w40/${code}.png`}
          alt=""
          width={28}
          height={19}
          style={{ borderRadius: 2, display: "block" }}
        />
        <h1 className="text-2xl font-bold">{country.nameEn}</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
            Campaign Image
          </p>
          <CountryImageCard country={country} currentUrl={data?.hero_image_url ?? null} />
        </div>

        <div className="lg:col-span-2">
          <CountryContentForm
            country={country}
            initialContent={(data?.content ?? {}) as Record<string, string>}
            initialSeo={(data?.seo ?? {}) as Record<string, string>}
            defaults={defaults}
          />
        </div>
      </div>
    </div>
  )
}
