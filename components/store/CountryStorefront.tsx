"use client"

import { useEffect, useState, type CSSProperties } from "react"
import type { Country } from "@/lib/countries"
import type { HomeProduct } from "@/types"
import { DEFAULT_HERO, resolveContent, uiText, type ContentOverrides } from "@/lib/storefront/copy"
import type { SocialLinks } from "@/components/store/SocialIcons"
import CartDrawer from "@/components/store/CartDrawer"
import { useCart } from "@/hooks/useCart"
import HomeHeader from "./home/HomeHeader"
import HomeHero from "./home/HomeHero"
import HomeCollection from "./home/HomeCollection"
import HomeCustomizer from "./home/HomeCustomizer"
import HomeFooter from "./home/HomeFooter"
import s from "./home/home.module.css"

interface Props {
  country: Country
  products: HomeProduct[]
  heroImageUrl?: string | null
  contentOverrides?: ContentOverrides | null
  socialLinks?: SocialLinks | null
  categories?: { id: string; name: string; slug: string }[]
}

// The US flag reads from its stripes and canton; the others work as plain bands
const US_STRIP =
  "linear-gradient(90deg, #2b3566 0 24%, transparent 24%), repeating-linear-gradient(#b3202e 0 14.3%, #f2eee6 14.3% 28.6%)"

export default function CountryStorefront({
  country,
  products,
  heroImageUrl,
  contentOverrides,
  socialLinks,
  categories = [],
}: Props) {
  const { itemCount, openCart } = useCart()
  const isHe = country.code === "il"
  // Only offer personal text when at least one product here can be printed with it
  const personal = products.some((p) => p.allow_personalization)
  const c = resolveContent(country, contentOverrides, personal)
  const ui = uiText(country)
  const chips = categories.map((cat) => ({ value: cat.slug, label: cat.name }))

  const [filter, setFilter] = useState("all")
  const [text, setText] = useState("")

  useEffect(() => {
    localStorage.setItem("otzma_country", country.code)
  }, [country.code])

  function goToCollection() {
    const section = document.getElementById("collection")
    section?.scrollIntoView()
    section?.focus({ preventScroll: true })
  }

  const strip = <div className={s.strip} aria-hidden style={{ background: country.code === "us" ? US_STRIP : country.flag }} />

  return (
    <div
      dir={isHe ? "rtl" : "ltr"}
      lang={isHe ? "he" : "en"}
      className={`${s.page} ${isHe ? "" : s.latin}`}
      style={{ "--accent": country.accent } as CSSProperties}
    >
      <HomeHeader
        country={country}
        ui={ui}
        categories={chips}
        showCustomizer={personal}
        cartCount={itemCount()}
        onCart={openCart}
        onCategory={(value) => {
          setFilter(value)
          goToCollection()
        }}
      />
      <main id="main-content" tabIndex={-1}>
        <HomeHero c={c} imageUrl={heroImageUrl || DEFAULT_HERO[country.code]} showCustomizer={personal} />
        {strip}
        <HomeCollection
          country={country}
          ui={ui}
          title={c.collectionTitle}
          products={products}
          categories={chips}
          filter={filter}
          onFilter={setFilter}
          text={text.trim()}
        />
        {personal && (
          <>
            {strip}
            <HomeCustomizer
              country={country}
              ui={ui}
              c={c}
              text={text}
              onText={setText}
              onUse={() => {
                setFilter("all")
                goToCollection()
              }}
            />
          </>
        )}
      </main>
      <HomeFooter country={country} ui={ui} tagline={c.footerBadge} socialLinks={socialLinks} />
      <CartDrawer />
    </div>
  )
}
