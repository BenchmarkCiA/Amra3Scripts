import { getUser } from "./session"

/** For API routes: the signed-in store admin, otherwise null. */
export async function requireAdmin() {
  const user = await getUser()
  return user?.role === "admin" ? user : null
}
