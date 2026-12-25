import { put } from "@vercel/blob"
import { NextRequest, NextResponse } from "next/server"
import { requireAdmin } from "@/lib/auth/requireAdmin"
import { checkImageUpload } from "@/lib/utils/imageUpload"

export async function POST(request: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const file = (await request.formData()).get("file") as File
    const check = checkImageUpload(file)
    if ("error" in check) return NextResponse.json({ error: check.error }, { status: 400 })

    const blob = await put(`products/${crypto.randomUUID()}.${check.ext}`, file, {
      access: "public",
      contentType: check.type,
    })
    return NextResponse.json({ url: blob.url })
  } catch (err) {
    console.error("Upload error:", err)
    return NextResponse.json({ error: "Upload failed" }, { status: 500 })
  }
}
