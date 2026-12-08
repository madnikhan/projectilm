"use client";

import { Node, mergeAttributes } from "@tiptap/core";
import {
  NodeViewWrapper,
  ReactNodeViewRenderer,
  type NodeViewProps,
} from "@tiptap/react";
import { parseVideoUrl } from "@/lib/media/video-url";

function VideoEmbedView({ node }: NodeViewProps) {
  const embedUrl = String(node.attrs.embedUrl ?? "");
  const provider = String(node.attrs.provider ?? "video");
  const originalUrl = String(node.attrs.originalUrl ?? embedUrl);

  if (!embedUrl) {
    return (
      <NodeViewWrapper className="my-3">
        <p className="rounded-xl border border-border px-3 py-2 text-sm text-muted-foreground">
          Invalid video embed
        </p>
      </NodeViewWrapper>
    );
  }

  return (
    <NodeViewWrapper className="my-3" data-drag-handle>
      <div className="overflow-hidden rounded-2xl border border-border bg-muted/30">
        <div className="relative aspect-video w-full">
          <iframe
            src={embedUrl}
            title={`${provider} video`}
            className="absolute inset-0 h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
        <div className="border-t border-border px-3 py-1.5 text-xs text-muted-foreground">
          <a
            href={originalUrl}
            target="_blank"
            rel="noreferrer"
            className="text-primary hover:underline"
          >
            Open original
          </a>
          <span className="mx-1.5">·</span>
          <span className="capitalize">{provider}</span>
        </div>
      </div>
    </NodeViewWrapper>
  );
}

export const VideoEmbed = Node.create({
  name: "videoEmbed",
  group: "block",
  atom: true,
  draggable: true,
  selectable: true,

  addAttributes() {
    return {
      provider: { default: null },
      videoId: { default: null },
      embedUrl: { default: null },
      originalUrl: { default: null },
    };
  },

  parseHTML() {
    return [{ tag: 'div[data-type="video-embed"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes(HTMLAttributes, { "data-type": "video-embed" })];
  },

  addNodeView() {
    return ReactNodeViewRenderer(VideoEmbedView);
  },

  addCommands() {
    return {
      insertVideoEmbed:
        (url: string) =>
        ({ commands }) => {
          const parsed = parseVideoUrl(url);
          if (!parsed) return false;
          return commands.insertContent({
            type: this.name,
            attrs: {
              provider: parsed.provider,
              videoId: parsed.videoId,
              embedUrl: parsed.embedUrl,
              originalUrl: parsed.originalUrl,
            },
          });
        },
    };
  },
});

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    videoEmbed: {
      insertVideoEmbed: (url: string) => ReturnType;
    };
  }
}
