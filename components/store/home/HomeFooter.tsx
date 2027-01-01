import Link from "next/link"
import type { Country } from "@/lib/countries"
import type { UiText } from "@/lib/storefront/copy"
import SocialIcons, { type SocialLinks } from "@/components/store/SocialIcons"
import Flag from "./Flag"
import s from "./home.module.css"

interface Props {
  country: Country
  ui: UiText
  tagline: string
  socialLinks?: SocialLinks | null
}

export default function HomeFooter({ country, ui, tagline, socialLinks }: Props) {
  return (
    <footer className={s.footer}>
      <div className={s.wrap}>
        <div>
          <span className={s.brand}>
            עוצמה
            <small>OTZMA</small>
          </span>
          {tagline && <p>{tagline}</p>}
        </div>
        <div>
          {socialLinks && <SocialIcons links={socialLinks} onDark />}
          <ul className={s.legal}>
            <li><Link href="/privacy-policy">{ui.privacy}</Link></li>
            <li><Link href="/cookie-policy">{ui.cookies}</Link></li>
            <li><Link href="/your-privacy-choices">{ui.privacyChoices}</Link></li>
            <li><Link href="/accessibility">{ui.accessibility}</Link></li>
          </ul>
          <div className={s.where}>
            <Flag code={country.code} />
            <span>{ui.viewing}</span>
            <Link href="/choose-country" className={s.linkBtn}>{ui.switchCountry}</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
