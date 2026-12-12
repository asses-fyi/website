export type SearchDocument = {
  slug: string;
  section: string;
  title: string;
  plainText: string;
};

export function searchDocuments(query: string, documents: SearchDocument[]) {
  const terms = query.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return [];
  return documents
    .map((page) => ({
      ...page,
      score: terms.reduce(
        (score, term) =>
          score +
          (page.title.toLocaleLowerCase().includes(term) ? 4 : 0) +
          (page.plainText.toLocaleLowerCase().includes(term) ? 1 : 0),
        0,
      ),
    }))
    .filter((page) => page.score > 0)
    .sort(
      (left, right) =>
        right.score - left.score || left.title.localeCompare(right.title),
    );
}
