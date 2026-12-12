import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const siteDescription =
  "Planned privacy tools for communication, encryption, identity, and file protection. ASSES is a proof of concept; most components are not yet implemented.";

export const metadata: Metadata = {
  metadataBase: new URL("https://asses.fyi"),
  title: { default: "ASSES", template: "%s · ASSES" },
  description: siteDescription,
  openGraph: {
    type: "website",
    siteName: "ASSES",
    title: "ASSES",
    description: siteDescription,
    url: "https://asses.fyi/",
  },
  twitter: { card: "summary", title: "ASSES", description: siteDescription },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <div className="site-shell">
          <SiteHeader />
          <main id="main-content" tabIndex={-1}>
            {children}
          </main>
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
