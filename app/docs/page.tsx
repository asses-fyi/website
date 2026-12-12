import type { Metadata } from "next";
import { DocumentPageView } from "@/components/documentation/document-page";
import { getDocument } from "@/lib/documentation";
import { createPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = createPageMetadata(
  "Documentation",
  "Technical documentation for the planned ASSES ecosystem.",
  "/docs/",
);

export default function DocumentationIndex() {
  const page = getDocument("index");
  if (!page) return null;
  return <DocumentPageView page={page} />;
}
