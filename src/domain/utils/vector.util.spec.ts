import { ARCFACE_EMBEDDING_DIM, cosineSimilarity } from './vector.util';

describe('vector.util', () => {
  it('uses 512-dim ArcFace embeddings', () => {
    expect(ARCFACE_EMBEDDING_DIM).toBe(512);
  });

  it('returns 1 for identical non-zero vectors', () => {
    expect(cosineSimilarity([1, 2, 3], [1, 2, 3])).toBeCloseTo(1, 6);
  });

  it('returns 0 for orthogonal vectors', () => {
    expect(cosineSimilarity([1, 0], [0, 1])).toBeCloseTo(0, 6);
  });

  it('returns -1 for mismatched lengths, empty vectors, or zero-norm vectors', () => {
    expect(cosineSimilarity([], [])).toBe(-1);
    expect(cosineSimilarity([1, 2], [1, 2, 3])).toBe(-1);
    expect(cosineSimilarity([0, 0, 0], [1, 2, 3])).toBe(-1);
  });
});
