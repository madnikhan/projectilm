import { describe, expect, it } from "vitest";
import {
  extractTextFromTipTap,
  parseWikiLinks,
  parseWikiLinksFromContent,
} from "@/lib/services/wikilinks";

describe("parseWikiLinks", () => {
  it("parses simple and aliased links and dedupes", () => {
    const links = parseWikiLinks(
      "See [[Adam (AS)]] and [[Adam (AS)|Adam]] then [[Creation of Humanity]].",
    );
    expect(links).toEqual([
      { raw: "[[Adam (AS)]]", target: "Adam (AS)", alias: undefined },
      {
        raw: "[[Creation of Humanity]]",
        target: "Creation of Humanity",
        alias: undefined,
      },
    ]);
  });

  it("supports alias syntax", () => {
    expect(parseWikiLinks("[[Surah Al-Baqarah|Baqarah]]")[0]).toEqual({
      raw: "[[Surah Al-Baqarah|Baqarah]]",
      target: "Surah Al-Baqarah",
      alias: "Baqarah",
    });
  });
});

describe("TipTap extraction", () => {
  it("extracts nested text and finds wikilinks", () => {
    const doc = {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [{ type: "text", text: "Link to [[Angels]] and [[Iblis]]." }],
        },
      ],
    };
    expect(extractTextFromTipTap(doc)).toContain("Angels");
    expect(parseWikiLinksFromContent(doc).map((l) => l.target)).toEqual([
      "Angels",
      "Iblis",
    ]);
  });
});
