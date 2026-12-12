import type { Metadata } from "next";
import Link from "next/link";
import { createPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = createPageMetadata(
  "A Stupidly Secure Encryption System for Your Information",
  "A proposed privacy and security ecosystem, currently focused on documentation and security guidance.",
  "/",
);

export default function HomePage() {
  return (
    <>
      <section className="home-opening">
        <h1>ASSES</h1>
        <p>A Stupidly Secure Encryption System for Your Information</p>
      </section>
      <div className="home-intro">
        <p>
          ASSES is a planned privacy and security ecosystem for communication,
          encryption, identity, and file protection.
        </p>
        <p className="status-line">
          For now, the project is mostly documentation and security guidance.
          Most planned software has not been implemented.
        </p>
        <nav className="home-links" aria-label="Project resources">
          <Link href="/docs/">Documentation</Link>
          <Link href="/docs/security/">Security guidance</Link>
        </nav>
      </div>
    </>
  );
}
