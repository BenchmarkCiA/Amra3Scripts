import Image from "next/image"
import Link from "next/link"
import { formatCountryPrice, type Country } from "@/lib/countries"
import type { UiText } from "@/lib/storefront/copy"
import type { HomeProduct } from "@/types"
import s from "./home.module.css"

interface Props {
  country: Country
  ui: UiText
  title: string
  products: HomeProduct[]
  categories: { value: string; label: string }[]
  filter: string
  onFilter: (value: string) => void
  /** Text the shopper typed, carried to the product page */
  text: string
}

export default function HomeCollection({ country, ui, title, products, categories, filter, onFilter, text }: Props) {
  const inCategory = filter === "all" ? products : products.filter((p) => p.category_slug === filter)
  // Once there is text to print, lead with the products that can carry it
  const shown = text
    ? [...inCategory].sort((a, b) => Number(b.allow_personalization) - Number(a.allow_personalization))
    : inCategory

  return (
    <section id="collection" className={s.collection} aria-labelledby="collection-title" tabIndex={-1}>
      <div className={s.wrap}>
        <div className={s.collectionHead}>
          <h2 id="collection-title" className={`${s.display} ${s.section} ${s.worn}`}>{title}</h2>
          {categories.length > 0 && (
            <div className={s.chips}>
              {[{ value: "all", label: ui.all }, ...categories].map((c) => (
                <button key={c.value} className={s.chip} aria-pressed={filter === c.value} onClick={() => onFilter(c.value)}>
                  {c.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {text && <p className={s.carrying}>{ui.carryingText(text)}</p>}

        {shown.length === 0 ? (
          <p>{ui.noProducts}</p>
        ) : (
          <ul className={s.grid}>
            {shown.map((product) => {
              const { image, price } = product
              const href = `/products/${product.slug}${
                text && product.allow_personalization ? `?text=${encodeURIComponent(text)}` : ""
              }`
              return (
                <li key={product.id} className={s.card}>
                  <div className={s.shot}>
                    {image && (
                      <Image
                        src={image.url}
                        alt={image.alt ?? product.title}
                        fill
                        sizes="(max-width: 700px) 100vw, (max-width: 1040px) 50vw, 33vw"
                      />
                    )}
                    {product.allow_personalization && <span className={s.badge}>{ui.personalBadge}</span>}
                  </div>
                  <div className={s.info}>
                    <h3>
                      <Link href={href}>{product.title}</Link>
                    </h3>
                    <div className={s.buy}>
                      {price !== null && (
                        <span className={s.price}>{formatCountryPrice(price, country)}</span>
                      )}
                      {/* The title link covers the whole card, so this is only its visible call to action */}
                      <span className={s.btn} aria-hidden>{ui.chooseSize}</span>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </section>
  )
}
