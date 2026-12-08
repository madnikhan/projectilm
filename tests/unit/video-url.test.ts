import { describe, expect, it } from "vitest";
import { parseVideoUrl } from "@/lib/media/video-url";

describe("parseVideoUrl", () => {
  it("parses youtube watch urls", () => {
    const parsed = parseVideoUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
    expect(parsed?.provider).toBe("youtube");
    expect(parsed?.videoId).toBe("dQw4w9WgXcQ");
    expect(parsed?.embedUrl).toBe("https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ");
  });

  it("parses youtu.be short urls", () => {
    const parsed = parseVideoUrl("https://youtu.be/dQw4w9WgXcQ");
    expect(parsed?.videoId).toBe("dQw4w9WgXcQ");
  });

  it("parses vimeo urls", () => {
    const parsed = parseVideoUrl("https://vimeo.com/123456789");
    expect(parsed?.provider).toBe("vimeo");
    expect(parsed?.embedUrl).toBe("https://player.vimeo.com/video/123456789");
  });

  it("rejects arbitrary hosts", () => {
    expect(parseVideoUrl("https://example.com/video/1")).toBeNull();
  });
});
