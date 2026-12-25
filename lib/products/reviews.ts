/** Validates admin review input. */
export function parseReview(body: Record<string, unknown>) {
  const reviewer_name = typeof body.reviewer_name === "string" ? body.reviewer_name.trim() : ""
  const rating = Number(body.rating)
  if (!reviewer_name) return { error: "Reviewer name is required" }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { error: "Rating must be between 1 and 5" }
  const text = typeof body.body === "string" ? body.body.trim() : ""
  return { review: { reviewer_name, rating, body: text || null } }
}
