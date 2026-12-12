import Link from "next/link";
import { documentationSections } from "@/config/docs";
import { documentPath } from "@/lib/doc-path";

export function DocumentationSidebar({ current }: { current: string }) {
  return (
    <aside className="doc-sidebar" aria-label="Documentation pages">
      {documentationSections.map((section) => (
        <details
          key={section.title}
          open={section.pages.includes(current as never)}
        >
          <summary>{section.title}</summary>
          <ul>
            {section.pages.map((slug) => (
              <li key={slug}>
                <Link
                  aria-current={slug === current ? "page" : undefined}
                  href={documentPath(slug)}
                >
                  {slug === "index"
                    ? "Documentation home"
                    : slug.endsWith("/index")
                      ? `${section.title} overview`
                      : slug.split("/").at(-1)?.replaceAll("-", " ")}
                </Link>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </aside>
  );
}
