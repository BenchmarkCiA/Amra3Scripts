import { createHmac } from "node:crypto"

/**
 * Signs login sessions. Without BETTER_AUTH_SECRET it is derived from the database
 * credentials, which are just as secret; changing them signs everyone out.
 */
export function authSecret(): string {
  if (process.env.BETTER_AUTH_SECRET) return process.env.BETTER_AUTH_SECRET
  const url = process.env.DATABASE_URL
  // Without a password there is nothing secret to derive from
  if (!url || !new URL(url).password) throw new Error("Set BETTER_AUTH_SECRET")
  return createHmac("sha256", url).update("better-auth-secret").digest("base64url")
}
