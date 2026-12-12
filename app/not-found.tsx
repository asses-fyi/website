import Link from "next/link";

export default function NotFound() {
  return (
    <section className="docs-layout">
      <article className="docs-article rst-content">
        <p className="home-index">404 / NOT FOUND</p>
        <h1>Page not found</h1>
        <p>This page is not part of the ASSES documentation.</p>
        <p>
          <Link href="/docs/">Return to the documentation index</Link>
        </p>
      </article>
    </section>
  );
}
