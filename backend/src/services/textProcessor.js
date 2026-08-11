/**
 * textProcessor.js
 * Handles cleaning raw document text and splitting it into overlapping
 * chunks suitable for retrieval. Chunk overlap preserves context that
 * would otherwise be lost at chunk boundaries.
 */

export function cleanText(raw) {
  return raw
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Splits text into chunks of ~chunkSize words with chunkOverlap words
 * shared between consecutive chunks.
 */
export function chunkText(text, chunkSize = 180, chunkOverlap = 40) {
  const words = cleanText(text).split(/\s+/);
  const chunks = [];

  if (words.length === 0) return chunks;

  let start = 0;
  let index = 0;

  while (start < words.length) {
    const end = Math.min(start + chunkSize, words.length);
    const chunkWords = words.slice(start, end);

    chunks.push({
      id: `chunk_${index}`,
      text: chunkWords.join(" "),
      wordStart: start,
      wordEnd: end,
    });

    if (end === words.length) break;
    start = end - chunkOverlap;
    index += 1;
  }

  return chunks;
}
