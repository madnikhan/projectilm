export type VideoProvider = "youtube" | "vimeo";

export type ParsedVideoUrl = {
  provider: VideoProvider;
  videoId: string;
  originalUrl: string;
  embedUrl: string;
};

const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtu.be",
  "www.youtu.be",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com",
]);

const VIMEO_HOSTS = new Set(["vimeo.com", "www.vimeo.com", "player.vimeo.com"]);

function youtubeEmbed(id: string) {
  return `https://www.youtube-nocookie.com/embed/${id}`;
}

function vimeoEmbed(id: string) {
  return `https://player.vimeo.com/video/${id}`;
}

/** Parse YouTube / Vimeo watch or embed URLs into a safe embed URL. */
export function parseVideoUrl(raw: string): ParsedVideoUrl | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return null;
  }

  if (url.protocol !== "https:" && url.protocol !== "http:") return null;

  const host = url.hostname.toLowerCase();

  if (YOUTUBE_HOSTS.has(host)) {
    let videoId: string | null = null;
    if (host === "youtu.be" || host === "www.youtu.be") {
      videoId = url.pathname.split("/").filter(Boolean)[0] ?? null;
    } else if (url.pathname.startsWith("/embed/")) {
      videoId = url.pathname.split("/")[2] ?? null;
    } else if (url.pathname.startsWith("/shorts/")) {
      videoId = url.pathname.split("/")[2] ?? null;
    } else {
      videoId = url.searchParams.get("v");
    }
    if (!videoId || !/^[a-zA-Z0-9_-]{6,}$/.test(videoId)) return null;
    return {
      provider: "youtube",
      videoId,
      originalUrl: trimmed,
      embedUrl: youtubeEmbed(videoId),
    };
  }

  if (VIMEO_HOSTS.has(host)) {
    const parts = url.pathname.split("/").filter(Boolean);
    const videoId = parts.find((part) => /^\d+$/.test(part)) ?? null;
    if (!videoId) return null;
    return {
      provider: "vimeo",
      videoId,
      originalUrl: trimmed,
      embedUrl: vimeoEmbed(videoId),
    };
  }

  return null;
}

export function isLikelyVideoUrl(text: string): boolean {
  return parseVideoUrl(text) != null;
}
