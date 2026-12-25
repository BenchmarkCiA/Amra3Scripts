import { getSessionCookie } from "better-auth/cookies"
import { NextResponse, type NextRequest } from "next/server"
import { STRICT_COUNTRIES } from "@/lib/consent/constants"

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Quick redirect for guests only. The real check is requireAdminPage()/requireAdmin(),
  // which reads the session and role from the database.
  if (pathname.startsWith("/admin") && !getSessionCookie(request)) {
    const login = new URL("/auth/login", request.url)
    login.searchParams.set("next", pathname)
    return NextResponse.redirect(login)
  }

  // ── Geo-aware consent mode ─────────────────────────────────────────────────
  // Forwarded as *request* headers so server components can read them via headers().
  const country = request.headers.get("x-vercel-ip-country") ?? "US"
  const headers = new Headers(request.headers)
  headers.set("x-consent-mode", STRICT_COUNTRIES.has(country) ? "strict" : "notice")
  headers.set("x-consent-country", country)
  headers.set("x-gpc", request.headers.get("Sec-GPC") === "1" ? "1" : "0")

  return NextResponse.next({ request: { headers } })
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
}
