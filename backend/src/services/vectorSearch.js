/**
 * vectorSearch.js
 * ----------------------------------------------------------------
 * A from-scratch implementation of TF-IDF vectorization + cosine
 * similarity search. This is the retrieval half of the RAG pipeline.
 *
 * Why build this instead of calling an embeddings API?
 * 1. Zero external dependency / zero extra API cost for retrieval.
 * 2. Fully deterministic and explainable — good for demonstrating
 *    understanding of how semantic search actually works under the hood.
 * 3. Runs entirely in-memory, so the whole app works offline except
 *    for the final answer-generation call to Claude.
 * ----------------------------------------------------------------
 */

const STOPWORDS = new Set([
  "a","an","the","is","are","was","were","be","been","being","of","and",
  "or","but","if","then","so","to","in","on","at","for","with","as","by",
  "this","that","these","those","it","its","from","also","into","about",
  "than","which","who","whom","will","can","could","would","should","do",
  "does","did","has","have","had","not","no","yes","i","you","he","she",
  "they","we","them","his","her","their","our","your"
]);

function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((tok) => tok.length > 1 && !STOPWORDS.has(tok));
}

function termFrequency(tokens) {
  const tf = new Map();
  tokens.forEach((tok) => tf.set(tok, (tf.get(tok) || 0) + 1));
  // normalize by document length
  tf.forEach((count, tok) => tf.set(tok, count / tokens.length));
  return tf;
}

/**
 * Builds an inverse-document-frequency map across all chunks.
 * idf(term) = ln( N / (1 + docsContainingTerm) ) + 1
 */
function buildIDF(tokenizedDocs) {
  const df = new Map();
  const N = tokenizedDocs.length;

  tokenizedDocs.forEach((tokens) => {
    const seen = new Set(tokens);
    seen.forEach((tok) => df.set(tok, (df.get(tok) || 0) + 1));
  });

  const idf = new Map();
  df.forEach((count, tok) => {
    idf.set(tok, Math.log(N / (1 + count)) + 1);
  });

  return idf;
}

function tfidfVector(tf, idf) {
  const vec = new Map();
  tf.forEach((freq, tok) => {
    const idfVal = idf.get(tok) || 0;
    vec.set(tok, freq * idfVal);
  });
  return vec;
}

function cosineSimilarity(vecA, vecB) {
  let dot = 0;
  let magA = 0;
  let magB = 0;

  vecA.forEach((val, key) => {
    magA += val * val;
    if (vecB.has(key)) dot += val * vecB.get(key);
  });
  vecB.forEach((val) => {
    magB += val * val;
  });

  if (magA === 0 || magB === 0) return 0;
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

/**
 * Builds a searchable index for a set of chunks belonging to one document.
 * Returns { search(query, topK) } bound to that index.
 */
export function buildIndex(chunks) {
  const tokenizedDocs = chunks.map((c) => tokenize(c.text));
  const idf = buildIDF(tokenizedDocs);

  const vectors = tokenizedDocs.map((tokens) => {
    const tf = termFrequency(tokens);
    return tfidfVector(tf, idf);
  });

  function search(query, topK = 4) {
    const queryTokens = tokenize(query);
    const queryTF = termFrequency(queryTokens);
    const queryVec = tfidfVector(queryTF, idf);

    const scored = chunks.map((chunk, i) => ({
      chunk,
      score: cosineSimilarity(queryVec, vectors[i]),
    }));

    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, topK)
      .filter((r) => r.score > 0);
  }

  return { search };
}
