"use client";

type GraphNote = { id: string; title: string; isPinned: boolean };
type GraphEdge = { fromNoteId: string; toNoteId: string };

type NotesGraphProps = {
  notes: GraphNote[];
  connections: GraphEdge[];
};

export function NotesGraph({ notes, connections }: NotesGraphProps) {
  if (notes.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Create notes and `[[wikilinks]]` to see a connection graph.
      </p>
    );
  }

  const width = 640;
  const height = 360;
  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(width, height) * 0.36;

  const positions = new Map(
    notes.map((note, index) => {
      const angle = (index / notes.length) * Math.PI * 2 - Math.PI / 2;
      return [
        note.id,
        {
          x: cx + Math.cos(angle) * radius,
          y: cy + Math.sin(angle) * radius,
        },
      ] as const;
    }),
  );

  return (
    <div className="overflow-x-auto rounded-2xl border border-border bg-card/40 p-3">
      <svg viewBox={`0 0 ${width} ${height}`} className="min-w-[520px] w-full">
        {connections.map((edge) => {
          const from = positions.get(edge.fromNoteId);
          const to = positions.get(edge.toNoteId);
          if (!from || !to) return null;
          return (
            <line
              key={`${edge.fromNoteId}-${edge.toNoteId}`}
              x1={from.x}
              y1={from.y}
              x2={to.x}
              y2={to.y}
              stroke="currentColor"
              className="text-border"
              strokeWidth={1.5}
            />
          );
        })}
        {notes.map((note) => {
          const pos = positions.get(note.id);
          if (!pos) return null;
          return (
            <g key={note.id}>
              <circle
                cx={pos.x}
                cy={pos.y}
                r={note.isPinned ? 10 : 7}
                className={note.isPinned ? "fill-primary" : "fill-foreground/80"}
              />
              <text
                x={pos.x}
                y={pos.y + 22}
                textAnchor="middle"
                className="fill-muted-foreground text-[10px]"
              >
                {note.title.length > 18 ? `${note.title.slice(0, 18)}…` : note.title}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
