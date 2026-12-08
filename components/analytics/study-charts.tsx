"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type StudyChartsProps = {
  dailyStudy: Array<{ date: string; minutes: number }>;
  plannedVsActual: Array<{ date: string; planned: number; actual: number }>;
  subjectDistribution: Array<{ name: string; minutes: number }>;
};

function shortDate(value: string) {
  return value.slice(5);
}

export function StudyCharts({
  dailyStudy,
  plannedVsActual,
  subjectDistribution,
}: StudyChartsProps) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="rounded-2xl border border-border bg-card/40 p-4">
        <h3 className="mb-3 text-sm font-medium">Daily study minutes (14 days)</h3>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={dailyStudy}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis dataKey="date" tickFormatter={shortDate} fontSize={11} />
              <YAxis fontSize={11} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="minutes"
                stroke="var(--primary)"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card/40 p-4">
        <h3 className="mb-3 text-sm font-medium">Planned vs actual (14 days)</h3>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={plannedVsActual}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis dataKey="date" tickFormatter={shortDate} fontSize={11} />
              <YAxis fontSize={11} />
              <Tooltip />
              <Legend />
              <Bar dataKey="planned" fill="var(--muted-foreground)" radius={4} />
              <Bar dataKey="actual" fill="var(--primary)" radius={4} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card/40 p-4 lg:col-span-2">
        <h3 className="mb-3 text-sm font-medium">Subject distribution (14 days)</h3>
        <div className="h-56">
          {subjectDistribution.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Complete timed sessions with a subject selected to populate this chart.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectDistribution} layout="vertical" margin={{ left: 24 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis type="number" fontSize={11} />
                <YAxis type="category" dataKey="name" width={100} fontSize={11} />
                <Tooltip />
                <Bar dataKey="minutes" fill="var(--primary)" radius={4} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
