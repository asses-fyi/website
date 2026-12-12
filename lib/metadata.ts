import type { Metadata } from "next";

const siteName = "ASSES";
const siteUrl = "https://asses.fyi";

export function createPageMetadata(
  title: string,
  description: string,
  path: string,
): Metadata {
  const pageTitle = `${title} · ${siteName}`;
  const url = `${siteUrl}${path}`;

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName,
      title: pageTitle,
      description,
      url,
    },
    twitter: {
      card: "summary",
      title: pageTitle,
      description,
    },
  };
}
