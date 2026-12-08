"use client";

import Link from "next/link";
import { useState } from "react";
import type { SearchHit } from "@/lib/services/search";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

type WorkspaceSearchProps = {
  initialQuery?: string;
  hits: SearchHit[];
};

export function WorkspaceSearch({ initialQuery = "", hits }: WorkspaceSearchProps) {
  const [query, setQuery] = useState(initialQuery);

  return (
    <div className="space-y-3">
      <form action="/library" method="get" className="flex gap-2">
        <Input
          name="q"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search notes, sources, research…"
        />
        <Button type="submit">Search</Button>
      </form>

      {initialQuery ? (
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">
            {hits.length} result{hits.length === 1 ? "" : "s"} for “{initialQuery}”
          </p>
          {hits.length === 0 ? (
            <p className="text-sm text-muted-foreground">No matches.</p>
          ) : (
            <ul className="space-y-2">
              {hits.map((hit) => (
                <li key={`${hit.type}-${hit.id}`}>
                  <Link
                    href={hit.href}
                    className="block rounded-2xl border border-border bg-card px-3 py-2 transition-colors hover:border-primary/40"
                  >
                    <div className="mb-1 flex items-center gap-2">
                      <p className="text-sm font-medium">{hit.title}</p>
                      <Badge variant="outline" className="rounded-full text-[10px]">
                        {hit.type.replaceAll("_", " ")}
                      </Badge>
                    </div>
                    {hit.snippet ? (
                      <p className="text-xs text-muted-foreground">{hit.snippet}</p>
                    ) : null}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}
