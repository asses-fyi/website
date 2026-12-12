import { readFileSync } from "node:fs";
import path from "node:path";
import type { ReactNode } from "react";
import { documentationPages } from "@/config/docs";

const docsRoot = path.join(process.cwd(), "docs");

export type DocumentPage = {
  slug: string;
  section: string;
  title: string;
  source: string;
  plainText: string;
};

function readPage(slug: string, section: string): DocumentPage {
  const source = readFileSync(path.join(docsRoot, `${slug}.rst`), "utf8");
  const lines = source.split("\n");
  const title = lines[0] ?? slug;
  return {
    slug,
    section,
    title,
    source,
    plainText: source.replace(/[-=~^`"#*+]/g, " ").replace(/\s+/g, " "),
  };
}

export const allDocuments = documentationPages.map(({ slug, section }) =>
  readPage(slug, section),
);

export function getDocument(slug: string) {
  return allDocuments.find((page) => page.slug === slug);
}

export function toDocumentHref(target: string, currentSlug: string) {
  const reference = target.replace(/\.rst$/, "");
  const currentDirectory = currentSlug.split("/").slice(0, -1);
  const parts =
    reference.startsWith(".") || !reference.includes("/")
      ? [...currentDirectory, ...reference.split("/")]
      : reference.split("/");
  const resolved: string[] = [];
  for (const part of parts) {
    if (part === "." || part === "") continue;
    if (part === "..") resolved.pop();
    else resolved.push(part);
  }
  const normalized = resolved.join("/").replace(/(?:^|\/)index$/, "");
  return `/docs/${normalized ? `${normalized}/` : ""}`;
}

function inline(text: string, key: string, currentSlug: string): ReactNode[] {
  const pattern =
    /``([^`]+)``|\*\*([^*]+)\*\*|:doc:`([^`]+)`|`([^`<>]+?) <(https?:\/\/[^>]+)>`_/g;
  const output: ReactNode[] = [];
  let cursor = 0;
  for (const match of text.matchAll(pattern)) {
    const index = match.index ?? 0;
    if (index > cursor) output.push(text.slice(cursor, index));
    if (match[1]) output.push(<code key={`${key}-${index}`}>{match[1]}</code>);
    else if (match[2])
      output.push(<strong key={`${key}-${index}`}>{match[2]}</strong>);
    else if (match[3]) {
      const targetMatch = match[3].match(/^(.*?)\s*<([^>]+)>$/);
      const target = targetMatch?.[2] ?? match[3];
      const label = targetMatch?.[1] ?? match[3].replaceAll("/", " ");
      output.push(
        <a key={`${key}-${index}`} href={toDocumentHref(target, currentSlug)}>
          {label}
        </a>,
      );
    } else if (match[4] && match[5]) {
      output.push(
        <a key={`${key}-${index}`} href={match[5]}>
          {match[4]}
        </a>,
      );
    }
    cursor = index + match[0].length;
  }
  if (cursor < text.length) output.push(text.slice(cursor));
  return output;
}

export function renderRst(source: string, currentSlug: string): ReactNode[] {
  const lines = source.replace(/\r/g, "").split("\n");
  const nodes: ReactNode[] = [];
  let index = 0;
  let key = 0;
  while (index < lines.length) {
    const line = lines[index] ?? "";
    if (!line.trim()) {
      index += 1;
      continue;
    }
    if (/^\.\. toctree::/.test(line)) {
      index += 1;
      while (
        index < lines.length &&
        (lines[index]?.startsWith("   ") || !lines[index]?.trim())
      )
        index += 1;
      continue;
    }
    if (/^\.\. _/.test(line) || /^\.\. /.test(line)) {
      index += 1;
      continue;
    }
    const next = lines[index + 1] ?? "";
    if (
      next.length >= line.trim().length &&
      /^([=~^"`:+#*-])\1+$/.test(next.trim())
    ) {
      const level = next.trim()[0];
      const headingLevel = level === "=" ? 1 : level === "-" ? 2 : 3;
      const Heading = `h${headingLevel}` as "h1" | "h2" | "h3";
      nodes.push(
        <Heading key={key++}>
          {inline(line.trim(), `heading-${key}`, currentSlug)}
        </Heading>,
      );
      index += 2;
      continue;
    }
    if (/^\s*\.\. code-block::/.test(line)) {
      const language = line.split("::")[1]?.trim() || "text";
      index += 1;
      while (index < lines.length && !lines[index]?.trim()) index += 1;
      const code: string[] = [];
      while (
        index < lines.length &&
        (lines[index]?.startsWith("   ") || !lines[index]?.trim())
      ) {
        code.push((lines[index] ?? "").replace(/^   /, ""));
        index += 1;
      }
      while (code.at(-1) === "") code.pop();
      nodes.push(
        <pre key={key++} data-language={language}>
          <code>{code.join("\n")}</code>
        </pre>,
      );
      continue;
    }
    if (/^\s*\*/.test(line) || /^\s*\d+\./.test(line)) {
      const ordered = /^\s*\d+\./.test(line);
      const items: ReactNode[] = [];
      while (
        index < lines.length &&
        (ordered
          ? /^\s*\d+\./.test(lines[index] ?? "")
          : /^\s*\*/.test(lines[index] ?? ""))
      ) {
        const item = (lines[index] ?? "")
          .replace(/^\s*(?:\*|\d+\.)\s+/, "")
          .trim();
        items.push(
          <li key={key++}>{inline(item, `item-${key}`, currentSlug)}</li>,
        );
        index += 1;
      }
      const List = ordered ? "ol" : "ul";
      nodes.push(<List key={key++}>{items}</List>);
      continue;
    }
    if (line.startsWith("+") || line.startsWith("|") || line.startsWith("=")) {
      const tableLines: string[] = [];
      while (index < lines.length && /^[+|= -]+$/.test(lines[index] ?? "")) {
        tableLines.push(lines[index] ?? "");
        index += 1;
      }
      if (tableLines.length > 2) {
        const rows = tableLines
          .filter((row) => row.startsWith("|"))
          .map((row) =>
            row
              .split("|")
              .slice(1, -1)
              .map((cell) => cell.trim()),
          );
        nodes.push(
          <table key={key++}>
            <tbody>
              {rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.map((cell, cellIndex) =>
                    rowIndex === 0 ? (
                      <th key={cellIndex}>
                        {inline(
                          cell,
                          `cell-${key}-${rowIndex}-${cellIndex}`,
                          currentSlug,
                        )}
                      </th>
                    ) : (
                      <td key={cellIndex}>
                        {inline(
                          cell,
                          `cell-${key}-${rowIndex}-${cellIndex}`,
                          currentSlug,
                        )}
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>,
        );
        continue;
      }
      index += 1;
      continue;
    }
    const paragraph = [line.trim()];
    index += 1;
    while (
      index < lines.length &&
      lines[index]?.trim() &&
      !/^\.\./.test(lines[index] ?? "") &&
      !/^\s*(?:\*|\d+\.)\s/.test(lines[index] ?? "") &&
      !/^([=~^"`:+#*-])\1+$/.test(lines[index] ?? "")
    ) {
      paragraph.push(lines[index]?.trim() ?? "");
      index += 1;
    }
    nodes.push(
      <p key={key++}>
        {inline(paragraph.join(" "), `paragraph-${key}`, currentSlug)}
      </p>,
    );
  }
  return nodes;
}
