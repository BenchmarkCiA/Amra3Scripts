import { describe, expect, it } from "vitest"
import { COUNTRIES, formatCountryPrice } from "@/lib/countries"
import { defaultContent, resolveContent } from "@/lib/storefront/copy"

describe("homepage copy", () => {
  it("keeps the default when an override is blank", () => {
    const c = resolveContent(COUNTRIES.il, { heroH1a: "  ", heroH1b: "שלי." })
    expect(c.heroH1a).toBe(defaultContent(COUNTRIES.il).heroH1a)
    expect(c.heroH1b).toBe("שלי.")
  })

  it("doesn't promise personal text in a store without it, but keeps what the admin wrote", () => {
    for (const country of [COUNTRIES.il, COUNTRIES.us]) {
      const c = resolveContent(country, null, false)
      expect(c.stat1Label).toBe("")
      expect(c.heroLead).not.toBe(defaultContent(country).heroLead)
    }
    expect(resolveContent(COUNTRIES.us, { heroLead: "Mine" }, false).heroLead).toBe("Mine")
  })
})

describe("formatCountryPrice", () => {
  it("shows the exact dollar price, without rounding cents away", () => {
    expect(formatCountryPrice(25.5, COUNTRIES.us)).toBe("$25.50")
    expect(formatCountryPrice(26, COUNTRIES.us)).toBe("$26")
  })
})
