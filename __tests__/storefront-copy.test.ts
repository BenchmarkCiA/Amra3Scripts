import { describe, expect, it } from "vitest"
import { COUNTRIES, formatCountryPrice } from "@/lib/countries"
import { defaultContent, resolveContent } from "@/lib/storefront/copy"

describe("homepage copy", () => {
  it("keeps the default when an override is blank", () => {
    const c = resolveContent(COUNTRIES.il, { heroH1a: "  ", heroH1b: "שלי." })
    expect(c.heroH1a).toBe(defaultContent(COUNTRIES.il).heroH1a)
    expect(c.heroH1b).toBe("שלי.")
  })
})

describe("formatCountryPrice", () => {
  it("shows the exact dollar price, without rounding cents away", () => {
    expect(formatCountryPrice(25.5, COUNTRIES.us)).toBe("$25.50")
    expect(formatCountryPrice(26, COUNTRIES.us)).toBe("$26")
  })
})
