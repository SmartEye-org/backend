export const ARCFACE_EMBEDDING_DIM = 512;
export const DEFAULT_FACE_MATCH_THRESHOLD = 0.6;

/**
 * Compute cosine similarity between two equal-length numeric vectors.
 * Returns -1 if vectors are empty, mismatched in length, or zero-magnitude.
 */
export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length === 0 || a.length !== b.length) {
    return -1;
  }

  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  if (normA === 0 || normB === 0) {
    return -1;
  }

  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}
