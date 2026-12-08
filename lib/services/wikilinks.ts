export type ParsedWikiLink = {
  raw: string;
  target: string;
  alias?: string;
};

const WIKILINK_RE = /\[\[([^\[\]]+?)\]\]/g;

/** Extract `[[Note]]` and `[[Note|Alias]]` references from plain text or TipTap-exported text. */
export function parseWikiLinks(input: string): ParsedWikiLink[] {
  const links: ParsedWikiLink[] = [];
  const seen = new Set<string>();

  for (const match of input.matchAll(WIKILINK_RE)) {
    const raw = match[0];
    const inner = match[1]?.trim();
    if (!inner) continue;

    const [targetPart, aliasPart] = inner.split("|").map((part) => part.trim());
    if (!targetPart) continue;

    const key = targetPart.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    links.push({
      raw,
      target: targetPart,
      alias: aliasPart || undefined,
    });
  }

  return links;
}

/** Collect text recursively from TipTap JSON. */
export function extractTextFromTipTap(doc: unknown): string {
  if (!doc || typeof doc !== "object") return "";
  const node = doc as {
    text?: string;
    content?: unknown[];
    attrs?: { originalUrl?: string; embedUrl?: string; videoId?: string };
  };
  const parts: string[] = [];
  if (typeof node.text === "string") parts.push(node.text);
  if (typeof node.attrs?.originalUrl === "string") parts.push(node.attrs.originalUrl);
  if (typeof node.attrs?.embedUrl === "string") parts.push(node.attrs.embedUrl);
  if (typeof node.attrs?.videoId === "string") parts.push(node.attrs.videoId);
  if (Array.isArray(node.content)) {
    for (const child of node.content) {
      parts.push(extractTextFromTipTap(child));
    }
  }
  return parts.join(" ");
}

export function parseWikiLinksFromContent(content: unknown, fallbackTitle = ""): ParsedWikiLink[] {
  const text = `${fallbackTitle}\n${extractTextFromTipTap(content)}`;
  return parseWikiLinks(text);
}
