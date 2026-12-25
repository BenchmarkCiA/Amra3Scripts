import { headers } from "next/headers"
import { NextRequest, NextResponse } from "next/server"
import { getAuth } from "@/lib/auth/server"

export async function POST(request: NextRequest) {
  await getAuth().api.signOut({ headers: await headers() })
  // 303 so the browser follows with GET
  return NextResponse.redirect(new URL("/", request.url), 303)
}
