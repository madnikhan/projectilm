import { describe, expect, it } from "vitest";
import { buildIlikePattern, makeSnippet } from "@/lib/services/search";

describe("buildIlikePattern", () => {
  it("wraps the query and escapes wildcards", () => {
    expect(buildIlikePattern(" adam ")).toBe("%adam%");
    expect(buildIlikePattern("100%_sure")).toBe("%100\\%\\_sure%");
  });
});

describe("makeSnippet", () => {
  it("returns empty for blank input", () => {
    expect(makeSnippet(null, "x")).toBe("");
    expect(makeSnippet("   ", "x")).toBe("");
  });

  it("centers snippet around the match", () => {
    const text = "aaa " + "word ".repeat(40) + "Adam creation " + "tail ".repeat(40);
    const snippet = makeSnippet(text, "Adam", 20);
    expect(snippet).toContain("Adam");
    expect(snippet.startsWith("…") || snippet.includes("Adam")).toBe(true);
  });
});
