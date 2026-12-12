import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocumentPageView } from "@/components/documentation/document-page";
import { allDocuments, getDocument } from "@/lib/documentation";
import { createPageMetadata } from "@/lib/metadata";

export const dynamicParams = false;

export function generateStaticParams() {
  return allDocuments
    .filter((page) => page.slug !== "index")
    .map((page) => ({
      slug: page.slug.replace(/(?:^|\/)index$/, "").split("/"),
    }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page =
    getDocument(slug.join("/")) ?? getDocument(`${slug.join("/")}/index`);
  if (!page) return {};
  return createPageMetadata(
    page.title,
    `${page.title}: ASSES technical documentation. Project status and design intent are identified on each page.`,
    `/docs/${slug.at(-1) === "index" ? slug.slice(0, -1).join("/") : slug.join("/")}${slug.at(-1) === "index" && slug.length === 1 ? "" : "/"}`,
  );
}

export default async function DocsPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const pageSlug = getDocument(slug.join("/"))
    ? slug.join("/")
    : `${slug.join("/")}/index`;
  const index = allDocuments.findIndex((page) => page.slug === pageSlug);
  const page = allDocuments[index];
  if (!page) notFound();
  return (
    <DocumentPageView
      page={page}
      previous={allDocuments[index - 1]}
      next={allDocuments[index + 1]}
    />
  );
}
