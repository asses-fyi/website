import type { MetadataRoute } from "next";
import { documentationPages } from "@/config/docs";

export const dynamic = "force-static";

const siteUrl = "https://asses.fyi";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "/",
    ...documentationPages.map(
      ({ slug }) =>
        `/docs/${slug.replace(/(?:^|\/)index$/, "") ? `${slug.replace(/(?:^|\/)index$/, "")}/` : ""}`,
    ),
  ].map((route) => ({ url: `${siteUrl}${route}` }));
}
