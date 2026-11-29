"use client";

import { useEffect, useRef, useState } from "react";
import { emit } from "@/lib/events";
import { moods, setMood, type MoodId } from "@/lib/moods";
import { blip } from "@/lib/sound";

export default function MoodPicker() {
  const [open, setOpen] = useState(false);
  const [mood, setCurrent] = useState<string>("ultraviolet");
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const read = () => setCurrent(document.documentElement.getAttribute("data-mood") ?? "ultraviolet");
    read();
    const watcher = new MutationObserver(read);
    watcher.observe(document.documentElement, { attributeFilter: ["data-mood"] });
    return () => watcher.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      root.current?.querySelector("button")?.focus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  const pick = (id: MoodId, x: number, y: number) => {
    setMood(id);
    emit("quest", "mood");
    blip(392, 523, 659);
    const ring = document.createElement("i");
    ring.className = "mood-ring";
    ring.style.left = `${x}px`;
    ring.style.top = `${y}px`;
    document.body.appendChild(ring);
    window.setTimeout(() => ring.remove(), 900);
  };

  return (
    <div className="mood" ref={root}>
      <button
        type="button"
        className="icon-button mood-button"
        aria-label="Change colour mood"
        title="Change colour mood"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <i aria-hidden="true" />
      </button>
      {open && (
        <div className="mood-menu" role="group" aria-label="Colour moods">
          {moods.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={mood === m.id}
              onClick={(e) => {
                const box = e.currentTarget.getBoundingClientRect();
                pick(m.id, box.left + 20, box.top + box.height / 2);
              }}
            >
              <i
                aria-hidden="true"
                style={{ background: `conic-gradient(${[...m.swatch, m.swatch[0]].join(", ")})` }}
              />
              {m.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
