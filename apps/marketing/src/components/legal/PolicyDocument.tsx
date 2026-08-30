"use client";

import React, { type ReactNode, useMemo } from "react";
import { Link } from "@/lib/navigation";
import LandingHeader from "@/components/layout/LandingHeader";
import Footer from "@/components/layout/Footer";
import { CTASection } from "@/components/landing/CTASection";
import { LegalNav } from "@/components/legal/LegalNav";
import { ArrowDownLeft } from "lucide-react";

type ContentBlock =
  | { type: "heading"; level: 2 | 3; text: string }
  | { type: "paragraph"; lines: string[] }
  | { type: "list"; items: string[] }
  | { type: "table"; rows: string[][] };

interface ParsedPolicy {
  title: string;
  effectiveDate: string;
  lastUpdated: string;
  blocks: ContentBlock[];
}

interface PolicyDocumentProps {
  markdown: string;
}

const tableDivider = /^\|(?:\s*:?-+:?\s*\|)+$/;

function cleanMetadata(value: string): string {
  return value.replace(/^\*\*/, "").replace(/\*\*\s*$/, "").trim();
}

function splitTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

function parsePolicy(markdown: string): ParsedPolicy {
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
  const title = lines.find((line) => line.startsWith("# "))?.slice(2).trim() ?? "Policy";
  const effectiveDate = cleanMetadata(
    lines.find((line) => line.includes("Effective date:")) ?? "Effective date: Not stated",
  );
  const lastUpdated = cleanMetadata(
    lines.find((line) => line.includes("Last updated:")) ?? "Last updated: Not stated",
  );

  const lastUpdatedIndex = lines.findIndex((line) => line.includes("Last updated:"));
  const blocks: ContentBlock[] = [];
  let index = Math.max(lastUpdatedIndex + 1, 0);

  while (index < lines.length) {
    const line = lines[index];

    if (!line.trim()) {
      index += 1;
      continue;
    }

    if (line.startsWith("### ")) {
      blocks.push({ type: "heading", level: 3, text: line.slice(4).trim() });
      index += 1;
      continue;
    }

    if (line.startsWith("## ")) {
      blocks.push({ type: "heading", level: 2, text: line.slice(3).trim() });
      index += 1;
      continue;
    }

    if (line.trim().startsWith("|") && !tableDivider.test(line.trim())) {
      const rows: string[][] = [];
      while (index < lines.length && lines[index].trim().startsWith("|")) {
        if (!tableDivider.test(lines[index].trim())) {
          rows.push(splitTableRow(lines[index]));
        }
        index += 1;
      }
      blocks.push({ type: "table", rows });
      continue;
    }

    if (line.startsWith("- ")) {
      const items: string[] = [];
      let current = "";

      while (index < lines.length && lines[index].trim()) {
        const listLine = lines[index];
        if (listLine.startsWith("- ")) {
          if (current) items.push(current);
          current = listLine.slice(2).trim();
        } else if (
          listLine.startsWith("## ") ||
          listLine.startsWith("### ") ||
          listLine.trim().startsWith("|")
        ) {
          break;
        } else {
          current = `${current} ${listLine.trim()}`.trim();
        }
        index += 1;
      }

      if (current) items.push(current);
      blocks.push({ type: "list", items });
      continue;
    }

    const paragraphLines: string[] = [];
    while (
      index < lines.length &&
      lines[index].trim() &&
      !lines[index].startsWith("## ") &&
      !lines[index].startsWith("### ") &&
      !lines[index].startsWith("- ") &&
      !lines[index].trim().startsWith("|")
    ) {
      paragraphLines.push(lines[index]);
      index += 1;
    }
    blocks.push({ type: "paragraph", lines: paragraphLines });
  }

  return { title, effectiveDate, lastUpdated, blocks };
}

function renderInline(text: string): ReactNode[] {
  const tokenPattern = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  const nodes: ReactNode[] = [];
  let cursor = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenPattern.exec(text)) !== null) {
    if (match.index > cursor) nodes.push(text.slice(cursor, match.index));
    const token = match[0];

    if (token.startsWith("**")) {
      nodes.push(<strong key={`${match.index}-strong`} className="font-medium">{token.slice(2, -2)}</strong>);
    } else if (token.startsWith("`")) {
      nodes.push(<span key={`${match.index}-code`} className="font-medium">{token.slice(1, -1)}</span>);
    } else {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        nodes.push(
          <a
            key={`${match.index}-link`}
            href={linkMatch[2]}
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-4 transition-opacity hover:opacity-60"
          >
            {linkMatch[1]}
          </a>,
        );
      }
    }
    cursor = match.index + token.length;
  }

  if (cursor < text.length) nodes.push(text.slice(cursor));
  return nodes;
}

function renderParagraph(lines: string[]): ReactNode[] {
  const groups: string[] = [];
  let current = "";

  for (const line of lines) {
    const hardBreak = /\s{2}$/.test(line);
    current = `${current} ${line.trim()}`.trim();
    if (hardBreak) {
      groups.push(current);
      current = "";
    }
  }
  if (current) groups.push(current);

  return groups.flatMap((group, index) => [
    ...renderInline(group),
    ...(index < groups.length - 1 ? [<br key={`${index}-break`} />] : []),
  ]);
}

function PolicyBody({ blocks }: { blocks: ContentBlock[] }) {
  return (
    <div className="text-lg font-normal leading-relaxed tracking-[-0.025em] text-black">
      {blocks.map((block, index) => {
        if (block.type === "heading" && block.level === 2) {
          return (
            <h2
              key={`${block.text}-${index}`}
              className="mb-4 mt-12 max-w-2xl text-2xl font-medium leading-tight tracking-[-0.025em] text-black first:mt-0"
              style={{ fontFamily: "var(--font-editorial)" }}
            >
              {block.text}
            </h2>
          );
        }

        if (block.type === "heading") {
          return (
            <h3
              key={`${block.text}-${index}`}
              className="mb-3 mt-8 max-w-2xl text-xl font-medium leading-snug tracking-[-0.025em] text-black"
              style={{ fontFamily: "var(--font-editorial)" }}
            >
              {block.text}
            </h3>
          );
        }

        if (block.type === "list") {
          return (
            <ul key={`list-${index}`} className="mt-4 max-w-2xl list-disc space-y-2 pl-6 marker:text-black">
              {block.items.map((item, itemIndex) => (
                <li key={`${item}-${itemIndex}`}>{renderInline(item)}</li>
              ))}
            </ul>
          );
        }

        if (block.type === "table") {
          const [header = [], ...rows] = block.rows;
          return (
            <div key={`table-${index}`} className="mt-6">
              <div className="border-y border-gray-200 md:hidden">
                {rows.map((row, rowIndex) => (
                  <dl key={`mobile-row-${rowIndex}`} className="border-b border-gray-200 py-3 last:border-0">
                    {row.map((cell, cellIndex) => (
                      <div key={`${cellIndex}-${cell}`} className="py-2 first:pt-0 last:pb-0">
                        <dt className="text-sm font-medium leading-relaxed text-black">
                          {renderInline(header[cellIndex] ?? `Column ${cellIndex + 1}`)}
                        </dt>
                        <dd className="mt-1 break-words text-sm leading-relaxed text-black">
                          {renderInline(cell)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                ))}
              </div>

              <div className="hidden border-y border-gray-200 md:block">
                <table className="w-full table-fixed border-collapse text-left text-sm leading-relaxed">
                  <thead>
                    <tr className="border-b border-gray-200">
                      {header.map((cell, cellIndex) => (
                        <th
                          key={`${cell}-${cellIndex}`}
                          className="break-words px-3 py-3 align-top font-medium first:pl-0 last:pr-0"
                        >
                          {renderInline(cell)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row, rowIndex) => (
                      <tr key={`row-${rowIndex}`} className="border-b border-gray-100 last:border-0">
                        {row.map((cell, cellIndex) => (
                          <td
                            key={`${cellIndex}-${cell}`}
                            className="break-words px-3 py-3 align-top first:pl-0 last:pr-0"
                          >
                            {renderInline(cell)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        }

        return (
          <p key={`paragraph-${index}`} className="mt-4 max-w-2xl first:mt-0">
            {renderParagraph(block.lines)}
          </p>
        );
      })}
    </div>
  );
}

export function PolicyDocument({ markdown }: PolicyDocumentProps) {
  const policy = useMemo(() => parsePolicy(markdown), [markdown]);

  return (
    <div className="flex flex-col bg-white">
      <LandingHeader />

      <div className="flex items-start pt-40">
        <div className="mx-auto w-full max-w-[76rem] px-4 md:px-6">
          <div className="max-w-3xl">
            <Link to="/legal" className="group/link relative inline-flex items-center text-sm font-normal tracking-[-0.025em] text-black transition-opacity duration-200">
              <ArrowDownLeft
                aria-hidden="true"
                className="absolute -left-3.5 h-3 w-3 translate-x-[0.125rem] translate-y-[-0.125rem] opacity-0 transition-all duration-200 group-hover/link:translate-x-0 group-hover/link:translate-y-0 group-hover/link:opacity-100 group-focus-visible/link:translate-x-0 group-focus-visible/link:translate-y-0 group-focus-visible/link:opacity-100"
              />
              Back to Legal
            </Link>
            <h1 className="mt-6 text-5xl font-normal leading-tight tracking-[-0.025em] text-black md:text-7xl">
              {policy.title}
            </h1>
            <div className="mt-6 space-y-1 text-sm font-normal tracking-[-0.025em] text-gray-400">
              <p>{policy.effectiveDate}</p>
              <p>{policy.lastUpdated}</p>
            </div>
          </div>
          <div className="mt-10 border-t border-gray-100" />
        </div>
      </div>

      <section className="w-full bg-white py-24">
        <div className="mx-auto flex max-w-[76rem] gap-16 px-4 md:px-6">
          <article className="min-w-0 flex-1">
            <PolicyBody blocks={policy.blocks} />
          </article>
          <LegalNav />
        </div>
      </section>

      <CTASection
        title="A defined assignment. A measured engagement."
        description="Each engagement covers agreed evidence, outputs, professional review, acceptance criteria, and measurement."
        ctaHref="/contact-sales"
        ctaLabel="Request access"
      />
      <Footer />
    </div>
  );
}
