"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  datePrecisions,
  timelineCategories,
} from "@/lib/validations/timeline";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type TimelineFiltersProps = {
  initial: {
    q?: string;
    category?: string;
    precision?: string;
    civilisation?: string;
    period?: string;
  };
  civilisations: string[];
  periods: string[];
};

export function TimelineFilters({
  initial,
  civilisations,
  periods,
}: TimelineFiltersProps) {
  const router = useRouter();
  const [q, setQ] = useState(initial.q ?? "");
  const [category, setCategory] = useState(initial.category ?? "ALL");
  const [precision, setPrecision] = useState(initial.precision ?? "ALL");
  const [civilisation, setCivilisation] = useState(initial.civilisation ?? "");
  const [period, setPeriod] = useState(initial.period ?? "");

  function applyFilters(event: React.FormEvent) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (category !== "ALL") params.set("category", category);
    if (precision !== "ALL") params.set("precision", precision);
    if (civilisation) params.set("civilisation", civilisation);
    if (period) params.set("period", period);
    const query = params.toString();
    router.push(query ? `/timeline?${query}` : "/timeline");
  }

  return (
    <form
      onSubmit={applyFilters}
      className="grid gap-3 rounded-2xl border border-border bg-card/40 p-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      <div className="space-y-1.5 sm:col-span-2 lg:col-span-3">
        <Label htmlFor="q">Search</Label>
        <Input
          id="q"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Title, place, period…"
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="category">Category</Label>
        <select
          id="category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="h-9 w-full rounded-xl border border-input bg-background px-3 text-sm"
        >
          <option value="ALL">All categories</option>
          {timelineCategories.map((value) => (
            <option key={value} value={value}>
              {value.replaceAll("_", " ")}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="precision">Precision</Label>
        <select
          id="precision"
          value={precision}
          onChange={(e) => setPrecision(e.target.value)}
          className="h-9 w-full rounded-xl border border-input bg-background px-3 text-sm"
        >
          <option value="ALL">All precisions</option>
          {datePrecisions.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="civilisation">Civilisation</Label>
        <select
          id="civilisation"
          value={civilisation}
          onChange={(e) => setCivilisation(e.target.value)}
          className="h-9 w-full rounded-xl border border-input bg-background px-3 text-sm"
        >
          <option value="">Any</option>
          {civilisations.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="period">Period</Label>
        <select
          id="period"
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="h-9 w-full rounded-xl border border-input bg-background px-3 text-sm"
        >
          <option value="">Any</option>
          {periods.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
      </div>
      <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-3">
        <Button type="submit">Apply filters</Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setQ("");
            setCategory("ALL");
            setPrecision("ALL");
            setCivilisation("");
            setPeriod("");
            router.push("/timeline");
          }}
        >
          Reset
        </Button>
      </div>
    </form>
  );
}
