import Link from "next/link";
import type { DocumentPage } from "@/lib/documentation";
import { renderRst } from "@/lib/documentation";
import { DocumentationSearch } from "@/components/documentation/search";
import { DocumentationSidebar } from "@/components/documentation/sidebar";
import { allDocuments } from "@/lib/documentation";
import { documentPath } from "@/lib/doc-path";

export function DocumentPageView({
  page,
  previous,
  next,
}: {
  page: DocumentPage;
  previous?: DocumentPage;
  next?: DocumentPage;
}) {
  return (
    <div className="docs-layout">
      <DocumentationSidebar current={page.slug} />
      <article className="docs-article">
        <div className="doc-tools">
          <span>{page.section}</span>
          <DocumentationSearch
            documents={allDocuments.map(
              ({ slug, section, title, plainText }) => ({
                slug,
                section,
                title,
                plainText,
              }),
            )}
          />
        </div>
        <div className="rst-content">{renderRst(page.source, page.slug)}</div>
        <nav className="doc-pagination" aria-label="Documentation pagination">
          {previous ? (
            <Link href={documentPath(previous.slug)}>
              <span>← Previous</span>
              <strong>{previous.title}</strong>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link href={documentPath(next.slug)}>
              <span>Next →</span>
              <strong>{next.title}</strong>
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </article>
    </div>
  );
}
