export type SearchHit = {
  id: string;
  type: "knowledge_note" | "source" | "research_project" | "research_note";
  title: string;
  snippet: string;
  href: string;
};

export function buildIlikePattern(query: string): string {
  return `%${query.trim().replace(/[%_]/g, "\\$&")}%`;
}

export function makeSnippet(text: string | null | undefined, query: string, radius = 80): string {
  const value = (text ?? "").replace(/\s+/g, " ").trim();
  if (!value) return "";
  const lower = value.toLowerCase();
  const q = query.trim().toLowerCase();
  const index = q ? lower.indexOf(q) : 0;
  if (index < 0) return value.slice(0, radius * 2);
  const start = Math.max(0, index - radius);
  const end = Math.min(value.length, index + q.length + radius);
  const prefix = start > 0 ? "…" : "";
  const suffix = end < value.length ? "…" : "";
  return `${prefix}${value.slice(start, end)}${suffix}`;
}
