"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ChevronDown, Menu, ShoppingBag, User, X } from "lucide-react"
import { COUNTRIES, type Country } from "@/lib/countries"
import type { UiText } from "@/lib/storefront/copy"
import Flag from "./Flag"
import s from "./home.module.css"

interface Props {
  country: Country
  ui: UiText
  categories: { value: string; label: string }[]
  /** Link to the personal-text section, when there is one */
  showCustomizer: boolean
  cartCount: number
  onCategory: (value: string) => void
  onCart: () => void
}

export default function HomeHeader({ country, ui, categories, showCustomizer, cartCount, onCategory, onCart }: Props) {
  const router = useRouter()
  const isHe = country.code === "il"
  const [menuOpen, setMenuOpen] = useState(false)
  const [pickerOpen, setPickerOpen] = useState(false)
  const headerRef = useRef<HTMLElement>(null)
  const pickerButton = useRef<HTMLButtonElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!menuOpen && !pickerOpen) return
    const close = () => {
      setMenuOpen(false)
      setPickerOpen(false)
    }
    const onPointer = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) close()
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return
      ;(pickerOpen ? pickerButton : menuButton).current?.focus()
      close()
    }
    document.addEventListener("pointerdown", onPointer)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("pointerdown", onPointer)
      document.removeEventListener("keydown", onKey)
    }
  }, [menuOpen, pickerOpen])

  return (
    <header className={s.header} ref={headerRef}>
      <div className={s.bar}>
        <Link href={`/${country.code}`} className={s.brand} aria-label="OTZMA">
          עוצמה
          <small>OTZMA</small>
        </Link>

        <nav id="home-nav" className={`${s.nav} ${menuOpen ? s.navOpen : ""}`} aria-label={ui.mainNav}>
          {categories.slice(0, 4).map((c) => (
            <button
              key={c.value}
              onClick={() => {
                setMenuOpen(false)
                onCategory(c.value)
              }}
            >
              {c.label}
            </button>
          ))}
          {showCustomizer && (
            <a href="#customizer" onClick={() => setMenuOpen(false)}>
              {ui.navCustomize}
            </a>
          )}
        </nav>

        <div className={s.tools}>
          <div className={s.picker}>
            <button
              ref={pickerButton}
              className={s.tool}
              aria-expanded={pickerOpen}
              aria-label={`${ui.switchCountry}: ${isHe ? country.nameHe : country.nameEn}`}
              onClick={() => {
                setMenuOpen(false)
                setPickerOpen((o) => !o)
              }}
            >
              <Flag code={country.code} />
              <span className={s.pickerName}>{isHe ? country.nameHe : country.nameEn}</span>
              <ChevronDown size={16} aria-hidden className={s.pickerName} />
            </button>
            {pickerOpen && (
              <div className={s.countries}>
                {Object.values(COUNTRIES).map((c) => (
                  <button
                    key={c.code}
                    aria-current={c.code === country.code ? "true" : undefined}
                    onClick={() => {
                      localStorage.setItem("otzma_country", c.code)
                      setPickerOpen(false)
                      router.push(`/${c.code}`)
                    }}
                  >
                    <Flag code={c.code} />
                    {isHe ? c.nameHe : c.nameEn}
                  </button>
                ))}
              </div>
            )}
          </div>
          <Link href="/account" className={s.tool} aria-label={ui.account}>
            <User size={22} aria-hidden />
          </Link>
          <button className={s.tool} onClick={onCart} aria-label={ui.cart(cartCount)}>
            <ShoppingBag size={22} aria-hidden />
            {cartCount > 0 && (
              <span className={s.count} aria-hidden>
                {cartCount}
              </span>
            )}
          </button>
          <button
            ref={menuButton}
            className={`${s.tool} ${s.menuBtn}`}
            aria-expanded={menuOpen}
            aria-controls="home-nav"
            aria-label={menuOpen ? ui.closeMenu : ui.openMenu}
            onClick={() => {
              setPickerOpen(false)
              setMenuOpen((o) => !o)
            }}
          >
            {menuOpen ? <X size={24} aria-hidden /> : <Menu size={24} aria-hidden />}
          </button>
        </div>
      </div>
    </header>
  )
}
