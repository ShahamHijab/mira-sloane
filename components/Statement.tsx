"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { about, projects } from "@/data/profile";
import { showProject } from "@/lib/events";

type Spot = { index: number; top: number; left: number };

// Number every word so the scroll position can light them in reading order.
let total = 0;
const pieces = about.statement.map((s) => {
  if (typeof s !== "string") return { ...s, at: total++ };
  return s.split(/(\s+)/).map((text) => ({ text, at: /\S/.test(text) ? total++ : -1 }));
});

const order = (at: number) => ({ "--i": at }) as CSSProperties;

/** The bio, with phrases that open a short note when pressed. */
export default function Statement() {
  const root = useRef<HTMLDivElement>(null);
  const [spot, setSpot] = useState<Spot | null>(null);

  useEffect(() => {
    if (!spot) return;
    const outside = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest(".term, .popover")) setSpot(null);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      root.current?.querySelector<HTMLButtonElement>('.term[aria-expanded="true"]')?.focus();
      setSpot(null);
    };
    const reset = () => setSpot(null);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    window.addEventListener("resize", reset);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
      window.removeEventListener("resize", reset);
    };
  }, [spot]);

  const part = spot ? about.statement[spot.index] : null;
  const note = part && typeof part !== "string" ? part : null;
  const project = projects.find((p) => p.id === note?.project);

  return (
    <div className="statement" ref={root} data-scroll="enter" data-from="0.92" data-to="0.4">
      <p style={{ "--n": total } as CSSProperties}>
        {pieces.map((s, i) =>
          Array.isArray(s) ? (
            s.map((w, j) =>
              w.at < 0 ? (
                w.text
              ) : (
                <span key={`${i}-${j}`} className="word" style={order(w.at)}>
                  {w.text}
                </span>
              ),
            )
          ) : (
            <button
              key={s.term}
              type="button"
              className="term word"
              style={order(s.at)}
              aria-expanded={spot?.index === i}
              onClick={(e) => {
                if (spot?.index === i) return setSpot(null);
                const el = e.currentTarget;
                const width = root.current?.clientWidth ?? 0;
                const card = Math.min(320, width);
                setSpot({
                  index: i,
                  top: el.offsetTop + el.offsetHeight + 10,
                  left: Math.max(0, Math.min(el.offsetLeft, width - card)),
                });
              }}
            >
              {s.term}
            </button>
          ),
        )}
      </p>
      {spot && note && (
        <div className="popover" role="note" style={{ top: spot.top, left: spot.left }} key={spot.index}>
          <p>{note.note}</p>
          {project && (
            <button type="button" onClick={() => showProject(project.id)}>
              See it in {project.name}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
