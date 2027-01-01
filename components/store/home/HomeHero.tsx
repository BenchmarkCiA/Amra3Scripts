import Image from "next/image"
import type { ContentOverrides } from "@/lib/storefront/copy"
import s from "./home.module.css"

interface Props {
  c: Required<ContentOverrides>
  imageUrl?: string
  showCustomizer: boolean
}

export default function HomeHero({ c, imageUrl, showCustomizer }: Props) {
  const facts = [
    [c.stat1Label, c.stat1Sub],
    [c.stat2Label, c.stat2Sub],
    [c.stat3Label, c.stat3Sub],
  ].filter(([label]) => label)

  return (
    <section className={s.hero}>
      {imageUrl && (
        <div className={s.photo}>
          <Image src={imageUrl} alt="" fill priority sizes="(max-width: 1365px) 100vw, 1365px" />
        </div>
      )}
      <div className={`${s.wrap} ${s.heroCopy}`}>
        <h1 className={`${s.display} ${s.worn}`}>
          <span>{c.heroH1a}</span> <span>{c.heroH1b}</span>
        </h1>
        <p className={s.lead}>{c.heroLead}</p>
        <div className={s.actions}>
          <a href="#collection" className={s.btn}>{c.heroCta1}</a>
          {showCustomizer && <a href="#customizer" className={`${s.btn} ${s.ghost}`}>{c.heroCta2}</a>}
        </div>
        {facts.length > 0 && (
          <ul className={s.facts}>
            {facts.map(([label, sub]) => (
              <li key={label}>
                <b>{label}</b>
                {sub}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
