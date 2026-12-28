// True for text made of pictures (and symbols like + = ?) with no letters or
// digits, e.g. "🐸🐸⬜". Those are shown much bigger than words.
export function isPictures(text: string): boolean {
  return /\p{Extended_Pictographic}/u.test(text) && !/[\p{L}\p{N}]/u.test(text);
}

// What a person would count as one character: "🧜‍♀️" is 1, "⚽🏆" is 2.
export function countGraphemes(text: string): number {
  if (typeof Intl.Segmenter !== 'function') return (text.match(/\p{Extended_Pictographic}(?:\uFE0F?\u200D\p{Extended_Pictographic})*/gu) ?? []).length;
  return [...new Intl.Segmenter().segment(text.trim())].length;
}
