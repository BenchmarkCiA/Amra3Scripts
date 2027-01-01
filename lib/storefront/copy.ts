import type { Country } from "@/lib/countries"

/** Text an admin can override per country; blank means "use the default". */
export interface ContentOverrides {
  announcement?: string
  heroH1a?: string
  heroH1b?: string
  heroLead?: string
  heroCta1?: string
  heroCta2?: string
  collectionTitle?: string
  stat1Label?: string
  stat1Sub?: string
  stat2Label?: string
  stat2Sub?: string
  stat3Label?: string
  stat3Sub?: string
  customizerH2a?: string
  customizerH2b?: string
  customizerLead?: string
  customizerLabel?: string
  footerBadge?: string
}

/** Default homepage text. Shared by the storefront and the admin form, so the two can't drift. */
export function defaultContent(country: Country): Required<ContentOverrides> {
  if (country.code === "il") {
    return {
      announcement: `כיתוב אישי על כל פריט · משלוח ל${country.shipLabel} · החזרה חינם 30 יום`,
      heroH1a: "השורשים שלך.",
      heroH1b: "בלי התנצלות.",
      heroLead: "הלבשה וציוד שנושאים את הכיתוב שאתה בוחר. הזהות שלך, בגוף ראשון.",
      heroCta1: "לכל הקולקציה",
      heroCta2: "עצב את שלך",
      collectionTitle: `הקולקציה של ${country.nameHe}`,
      stat1Label: "עד 22 תווים",
      stat1Sub: "כיתוב אישי",
      stat2Label: "30 יום",
      stat2Sub: "החזרה חינם",
      stat3Label: "",
      stat3Sub: "",
      customizerH2a: "הכיתוב שלך.",
      customizerH2b: "העוצמה שלך.",
      customizerLead: "שם, שנה או משפט שחשוב לך. כותבים כאן, ורואים אותו על החולצה.",
      customizerLabel: "הכיתוב שלך",
      footerBadge: "",
    }
  }
  return {
    announcement: `Personal text on every item · Shipping to ${country.shipLabelEn} · Free returns 30 days`,
    heroH1a: "Your roots.",
    heroH1b: "No apologies.",
    heroLead: "Apparel and gear carrying the text you choose. Your identity, in the first person.",
    heroCta1: "See full collection",
    heroCta2: "Design yours",
    collectionTitle: `The ${country.nameEn} collection`,
    stat1Label: "22 characters",
    stat1Sub: "of personal text",
    stat2Label: "30 days",
    stat2Sub: "free returns",
    stat3Label: "",
    stat3Sub: "",
    customizerH2a: "Your text.",
    customizerH2b: "Your strength.",
    customizerLead: "A name, a year or a line that matters to you. Write it here and see it on the shirt.",
    customizerLabel: "Your text",
    footerBadge: "",
  }
}

/** `personal`: whether this store has any product that takes personal text. */
export function resolveContent(
  country: Country,
  overrides?: ContentOverrides | null,
  personal = true
): Required<ContentOverrides> {
  const withoutPersonal: ContentOverrides = {
    heroLead: country.code === "il" ? "הלבשה וציוד למי שגאה במקום שממנו הוא בא." : "Apparel and gear for people proud of where they come from.",
    stat1Label: "",
    stat1Sub: "",
  }
  const filled = Object.fromEntries(Object.entries(overrides ?? {}).filter(([, v]) => v?.trim()))
  return { ...defaultContent(country), ...(personal ? {} : withoutPersonal), ...filled }
}

/** Interface text that isn't editable in the admin. */
export function uiText(country: Country) {
  return country.code === "il"
    ? {
        navCustomize: "הכיתוב שלך",
        mainNav: "ניווט ראשי",
        openMenu: "פתיחת תפריט",
        closeMenu: "סגירת תפריט",
        switchCountry: "החלפת מדינה",
        account: "החשבון שלי",
        cart: (n: number) => (n ? `עגלה, ${n} פריטים` : "עגלה"),
        all: "הכל",
        noProducts: "אין מוצרים בקטגוריה הזאת כרגע.",
        personalBadge: "כיתוב אישי",
        chooseSize: "לבחירת מידה",
        carryingText: (s: string) => `הכיתוב ״${s}״ יעבור איתך לפריטים המסומנים ״כיתוב אישי״.`,
        defaultText: "השם שלך",
        charsLeft: (n: number) => `נשארו ${n} תווים`,
        useText: "לבחירת פריט עם הכיתוב",
        previewNote: "הדמיה. הגודל והמיקום הסופיים תלויים בפריט.",
        privacy: "פרטיות",
        cookies: "עוגיות",
        privacyChoices: "בחירות הפרטיות שלך",
        accessibility: "נגישות",
        viewing: `החנות של ${country.nameHe}, ${country.currency.name}`,
      }
    : {
        navCustomize: "Your text",
        mainNav: "Main",
        openMenu: "Open menu",
        closeMenu: "Close menu",
        switchCountry: "Switch country",
        account: "My account",
        cart: (n: number) => (n ? `Cart, ${n} items` : "Cart"),
        all: "All",
        noProducts: "No products in this category right now.",
        personalBadge: "Personal text",
        chooseSize: "Choose size",
        carryingText: (s: string) => `“${s}” goes with you to items marked “Personal text”.`,
        defaultText: "Your name",
        charsLeft: (n: number) => `${n} characters left`,
        useText: "Choose an item with this text",
        previewNote: "Preview. Final size and position depend on the item.",
        privacy: "Privacy policy",
        cookies: "Cookie policy",
        privacyChoices: "Your privacy choices",
        accessibility: "Accessibility",
        viewing: `${country.nameEn} store, ${country.currency.nameEn}`,
      }
}
export type UiText = ReturnType<typeof uiText>

/** Campaign photo used until an admin uploads one. */
export const DEFAULT_HERO: Partial<Record<Country["code"], string>> = {
  il: "/campaign/il-lion.webp",
  us: "/campaign/us.webp",
}

/** Longest personal text we print. */
export const MAX_TEXT = 22
