import { betterAuth } from "better-auth"
import { drizzleAdapter } from "better-auth/adapters/drizzle"
import { nextCookies } from "better-auth/next-js"
import { db } from "@/lib/db"
import { accounts, customers, rateLimits, sessions, users, verifications } from "@/lib/db/schema"
import { siteUrls } from "@/lib/utils/siteUrl"
import { authSecret } from "./secret"

function create() {
  const urls = siteUrls()

  return betterAuth({
    secret: authSecret(),
    baseURL: urls[0],
    trustedOrigins: urls,
    database: drizzleAdapter(db, {
      provider: "pg",
      schema: { user: users, session: sessions, account: accounts, verification: verifications, rateLimit: rateLimits },
    }),
    emailAndPassword: { enabled: true, minPasswordLength: 8 },
    user: {
      additionalFields: {
        // input: false — a role sent with the sign-up request is rejected
        role: { type: "string", required: false, defaultValue: "customer", input: false },
        marketingConsent: { type: "boolean", required: false, defaultValue: false, input: true },
      },
    },
    // Counted in the database because serverless instances don't share memory
    rateLimit: { enabled: process.env.NODE_ENV === "production", storage: "database" },
    databaseHooks: {
      user: {
        create: {
          after: async (user) => {
            const [first, ...rest] = user.name.trim().split(/\s+/)
            await db.insert(customers).values({
              id: user.id,
              email: user.email,
              full_name: user.name.trim() || null,
              first_name: first || null,
              last_name: rest.join(" ") || null,
              marketing_consent: (user as { marketingConsent?: boolean }).marketingConsent === true,
            }).onConflictDoNothing()
          },
        },
      },
      session: {
        create: {
          // The store does not keep IP addresses
          before: async (session) => ({ data: { ...session, ipAddress: null } }),
        },
      },
    },
    plugins: [nextCookies()],
  })
}

let instance: ReturnType<typeof create> | null = null

/** Created on first use so builds don't need the secret or a database. */
export function getAuth() {
  return (instance ??= create())
}
