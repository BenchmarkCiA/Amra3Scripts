import { COUNTRIES } from "@/lib/countries"
import type { DbOrTx } from "./index"
import { country_settings, site_settings } from "./schema"

const DEFAULT_SETTINGS: Record<string, unknown> = {
  social_links: { instagram: "", tiktok: "", facebook: "" },
  chat_settings: { enabled: false, position: "bottom-right", greeting: "Hi there! How can we help you?" },
  chat_faqs: [],
  popup_settings: {
    enabled: false, template: "discount", timing: "delay", timing_value: 3, frequency: "session", pages: "all",
    heading: "Get 10% Off Your First Order",
    body: "Join our community and receive an exclusive discount on your first purchase.",
    discount_percent: 10, cta_label: "Shop Now", cta_url: "",
  },
  popup_coupon: { code: "" },
}

/** Inserts default settings. Safe to run again: existing rows are never overwritten. */
export async function seed(db: DbOrTx) {
  await db.insert(country_settings)
    .values(Object.keys(COUNTRIES).map((country_code) => ({ country_code })))
    .onConflictDoNothing()
  await db.insert(site_settings)
    .values(Object.entries(DEFAULT_SETTINGS).map(([key, value]) => ({ key, value })))
    .onConflictDoNothing()
}
