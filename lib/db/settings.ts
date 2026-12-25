import { eq } from "drizzle-orm"
import { db } from "./index"
import { site_settings } from "./schema"

export async function getSetting<T>(key: string): Promise<T | null> {
  const [row] = await db.select({ value: site_settings.value }).from(site_settings).where(eq(site_settings.key, key))
  return (row?.value as T | undefined) ?? null
}

export async function setSetting(key: string, value: unknown) {
  await db.insert(site_settings).values({ key, value }).onConflictDoUpdate({ target: site_settings.key, set: { value } })
}
