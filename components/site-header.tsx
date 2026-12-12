import Link from "next/link";
import { SiteNav } from "@/components/site-nav";

export function SiteHeader() {
  return (
    <header className="site-header">
      <Link href="/" aria-label="ASSES home" className="brand">
        <span>ASSES</span>
      </Link>
      <SiteNav />
    </header>
  );
}
