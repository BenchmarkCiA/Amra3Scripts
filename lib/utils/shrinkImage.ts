import { MAX_UPLOAD_BYTES } from "./imageUpload"

const LONGEST_EDGES = [2400, 1800, 1200]

/**
 * Brings a large photo under the upload limit, in the browser.
 * Vercel refuses bigger requests before our code runs, so this can't happen on the server.
 */
export async function shrinkImage(file: File): Promise<File> {
  // Redrawing a GIF would drop its animation; the server explains the limit for those
  if (file.size <= MAX_UPLOAD_BYTES || file.type === "image/gif") return file

  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error("This image could not be read. Try saving it as a JPG.")
  })
  try {
    for (const edge of LONGEST_EDGES) {
      const scale = Math.min(1, edge / Math.max(bitmap.width, bitmap.height))
      const canvas = document.createElement("canvas")
      canvas.width = Math.round(bitmap.width * scale)
      canvas.height = Math.round(bitmap.height * scale)
      canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)

      const encode = (type: string) => new Promise<Blob | null>((done) => canvas.toBlob(done, type, 0.88))
      let blob = await encode("image/webp")
      // Safari can't write WebP and returns PNG instead; only a PNG source may need that transparency
      if (blob?.type !== "image/webp" && file.type !== "image/png") blob = await encode("image/jpeg")

      if (blob && blob.size <= MAX_UPLOAD_BYTES) {
        const ext = blob.type.split("/")[1].replace("jpeg", "jpg")
        return new File([blob], `${file.name.replace(/\.[^.]+$/, "")}.${ext}`, { type: blob.type })
      }
    }
  } finally {
    bitmap.close()
  }
  throw new Error("This image is too large. Use one smaller than 4 MB.")
}
