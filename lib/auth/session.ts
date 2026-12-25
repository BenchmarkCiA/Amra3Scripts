import { cache } from "react"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { getAuth } from "./server"

/** The signed-in user, or null. Read once per request. */
export const getUser = cache(async () => {
  const session = await getAuth().api.getSession({ headers: await headers() })
  return session?.user ?? null
})

const loginUrl = (next: string) => `/auth/login?next=${encodeURIComponent(next)}`

/** For account pages: redirects guests to sign in. */
export async function requireUserPage(next: string) {
  return (await getUser()) ?? redirect(loginUrl(next))
}

/** For admin pages. Every page calls it: layouts don't re-run on client navigation. */
export async function requireAdminPage(next = "/admin") {
  const user = await getUser()
  if (!user) redirect(loginUrl(next))
  if (user.role !== "admin") redirect("/account")
  return user
}
