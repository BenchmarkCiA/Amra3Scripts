const fromHost = (host: string | undefined) => (host ? `https://${host}` : null)

/**
 * Addresses this deployment answers on, the main one first.
 * Previews run on their own hostnames, so they come before the production address there.
 */
export function siteUrls(): string[] {
  const own = [fromHost(process.env.VERCEL_BRANCH_URL), fromHost(process.env.VERCEL_URL)]
  const canonical = [process.env.NEXT_PUBLIC_APP_URL || null, fromHost(process.env.VERCEL_PROJECT_PRODUCTION_URL)]
  const all = process.env.VERCEL_ENV === "preview" ? [...own, ...canonical] : [...canonical, ...own]
  return [...new Set(all.filter((u): u is string => !!u).map((u) => u.replace(/\/+$/, "")))]
}
