"use client";

import { useRef, useState } from "react";

const start = [
  { id: 1, text: "Offline first", x: 8, y: 14, tone: "violet" },
  { id: 2, text: "Merge, never overwrite", x: 54, y: 30, tone: "orchid" },
  { id: 3, text: "Ship on Friday?", x: 22, y: 62, tone: "aqua" },
];

export default function Collab() {
  const board = useRef<HTMLDivElement>(null);
  const [notes, setNotes] = useState(start);
  const grab = useRef<{ id: number; dx: number; dy: number } | null>(null);

  const place = (id: number, x: number, y: number) =>
    setNotes((all) =>
      all.map((n) =>
        n.id === id
          ? { ...n, x: Math.max(0, Math.min(62, x)), y: Math.max(0, Math.min(76, y)) }
          : n,
      ),
    );

  return (
    <div className="collab" ref={board}>
      {notes.map((n) => (
        <button
          key={n.id}
          type="button"
          className="note"
          data-tone={n.tone}
          style={{ left: `${n.x}%`, top: `${n.y}%` }}
          aria-label={`Note: ${n.text}. Drag it, or move it with the arrow keys.`}
          onPointerDown={(e) => {
            const box = e.currentTarget.getBoundingClientRect();
            grab.current = { id: n.id, dx: e.clientX - box.left, dy: e.clientY - box.top };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            const held = grab.current;
            const area = board.current?.getBoundingClientRect();
            if (!held || held.id !== n.id || !area) return;
            place(
              n.id,
              ((e.clientX - held.dx - area.left) / area.width) * 100,
              ((e.clientY - held.dy - area.top) / area.height) * 100,
            );
          }}
          onPointerUp={() => (grab.current = null)}
          onPointerCancel={() => (grab.current = null)}
          onKeyDown={(e) => {
            const step: Record<string, [number, number]> = {
              ArrowLeft: [-4, 0],
              ArrowRight: [4, 0],
              ArrowUp: [0, -4],
              ArrowDown: [0, 4],
            };
            const move = step[e.key];
            if (!move) return;
            e.preventDefault();
            place(n.id, n.x + move[0], n.y + move[1]);
          }}
        >
          {n.text}
        </button>
      ))}
      {["Ana", "Wei", "Sam"].map((name, i) => (
        <span key={name} className={`cursor cursor-${i + 1}`} aria-hidden="true">
          <svg viewBox="0 0 16 18">
            <path d="M1 1l13 7-6 1.5L5 16z" />
          </svg>
          <b>{name}</b>
        </span>
      ))}
    </div>
  );
}
