export function documentPath(slug: string) {
  const path = slug.replace(/(?:^|\/)index$/, "");
  return `/docs/${path ? `${path}/` : ""}`;
}
