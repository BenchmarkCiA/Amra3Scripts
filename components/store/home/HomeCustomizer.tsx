import Image from "next/image"
import type { Country } from "@/lib/countries"
import { MAX_TEXT, type ContentOverrides, type UiText } from "@/lib/storefront/copy"
import s from "./home.module.css"

interface Props {
  country: Country
  ui: UiText
  c: Required<ContentOverrides>
  text: string
  onText: (value: string) => void
  onUse: () => void
}

/** Font size, in % of the shirt's width, that keeps the longest word inside the print area. */
function printSize(text: string, wide: boolean): number {
  const longest = Math.max(...text.split(/\s+/).map((w) => w.length), 1)
  return Math.min(13, 38 / (longest * (wide ? 0.82 : 0.58)))
}

export default function HomeCustomizer({ country, ui, c, text, onText, onUse }: Props) {
  const print = text.trim() || ui.defaultText
  return (
    <section id="customizer" className={s.customizer} aria-labelledby="customizer-title">
      <div className={`${s.wrap} ${s.split}`}>
        <div>
          <figure className={s.tee}>
            <Image src="/campaign/tee.webp" alt="" fill sizes="(max-width: 820px) 100vw, 600px" />
            <p className={`${s.print} ${s.worn}`} dir="auto" style={{ fontSize: `${printSize(print, country.code === "il")}cqw` }}>
              {print}
            </p>
          </figure>
          <p className={s.note}>{ui.previewNote}</p>
        </div>

        <form
          className={s.form}
          onSubmit={(e) => {
            e.preventDefault()
            onUse()
          }}
        >
          <h2 id="customizer-title" className={`${s.display} ${s.section} ${s.worn}`}>
            <span>{c.customizerH2a}</span> <span>{c.customizerH2b}</span>
          </h2>
          <p>{c.customizerLead}</p>
          <div className={s.field}>
            <label htmlFor="home-text">{c.customizerLabel}</label>
            <input
              id="home-text"
              type="text"
              dir="auto"
              autoComplete="off"
              value={text}
              placeholder={ui.defaultText}
              maxLength={MAX_TEXT}
              aria-describedby="home-text-left"
              onChange={(e) => onText(e.target.value)}
            />
            <small id="home-text-left">{ui.charsLeft(MAX_TEXT - text.length)}</small>
          </div>
          <div className={s.presets}>
            {country.presets.map((preset) => (
              <button key={preset} type="button" className={s.chip} onClick={() => onText(preset)}>
                {preset}
              </button>
            ))}
          </div>
          <button type="submit" className={s.btn}>{ui.useText}</button>
        </form>
      </div>
    </section>
  )
}
