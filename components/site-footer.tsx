import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <Link href="/" className="footer-mark">
        ASSES{" "}
        <span>— A Stupidly Secure Encryption System for Your Information</span>
      </Link>
      <p>A proof of concept. Most software is not yet implemented.</p>
      <Link href="/docs/">
        Browse documentation <span aria-hidden="true">↗</span>
      </Link>
    </footer>
  );
}
