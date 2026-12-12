"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { searchDocuments, type SearchDocument } from "@/lib/search-index";
import { documentPath } from "@/lib/doc-path";

export function DocumentationSearch({
  documents,
}: {
  documents: SearchDocument[];
}) {
  const [query, setQuery] = useState("");
  const matches = useMemo(
    () => searchDocuments(query, documents),
    [query, documents],
  );
  return (
    <div className="doc-search">
      <label htmlFor="doc-search">Search the documentation</label>
      <input
        id="doc-search"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Try “reverse alias”"
      />
      {query.trim() && (
        <ul aria-live="polite">
          {matches.slice(0, 8).map((page) => (
            <li key={page.slug}>
              <Link href={documentPath(page.slug)}>
                <strong>{page.title}</strong>
                <span>{page.section}</span>
              </Link>
            </li>
          ))}
          {matches.length === 0 && (
            <li className="no-results">No matching pages.</li>
          )}
        </ul>
      )}
    </div>
  );
}
