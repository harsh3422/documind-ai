/**
 * Simple in-memory store.
 * Swap this for MongoDB/Postgres in production — kept in-memory here
 * so the project runs with zero external DB setup for demo purposes.
 */

const documents = new Map(); // docId -> { id, name, chunks, index, createdAt }

export const store = {
  save(doc) {
    documents.set(doc.id, doc);
    return doc;
  },
  get(docId) {
    return documents.get(docId);
  },
  list() {
    return Array.from(documents.values()).map(({ id, name, createdAt, chunkCount }) => ({
      id,
      name,
      createdAt,
      chunkCount,
    }));
  },
  delete(docId) {
    return documents.delete(docId);
  },
};
