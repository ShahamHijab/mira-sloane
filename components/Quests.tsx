"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { profile, quests, type QuestId } from "@/data/profile";
import { confetti } from "@/lib/confetti";
import { emit, listen } from "@/lib/events";
import { blip, setSound, soundOn } from "@/lib/sound";
import Modal from "./Modal";

const KEY = "quests-found";

/** Tracks what the visitor has discovered, and celebrates it. */
export default function Quests() {
  const [found, setFound] = useState<QuestId[]>([]);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState<{ title: string; count: number } | null>(null);
  const [sound, setSoundState] = useState(false);
  const known = useRef<QuestId[]>([]);
  const timer = useRef<number | undefined>(undefined);
  const dock = useRef<HTMLButtonElement>(null);

  const done = found.length === quests.length;

  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(sessionStorage.getItem(KEY) ?? "[]");
      if (Array.isArray(saved)) {
        known.current = quests.map((q) => q.id).filter((id) => saved.includes(id));
        setFound(known.current);
      }
    } catch {
      /* Start from zero. */
    }
    setSoundState(soundOn());
  }, []);

  const complete = useCallback((id: QuestId) => {
    if (known.current.includes(id)) return;
    known.current = [...known.current, id];
    setFound(known.current);
    try {
      sessionStorage.setItem(KEY, JSON.stringify(known.current));
    } catch {
      /* Progress lasts until reload. */
    }
    const title = quests.find((q) => q.id === id)?.title ?? "";
    setToast({ title, count: known.current.length });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(null), 2800);
    blip(523, 659, 784);

    const box = dock.current?.getBoundingClientRect();
    if (box) confetti(box.left + box.width / 2, box.top, 18);

    if (known.current.length === quests.length) {
      // Let the last action finish before the celebration takes over.
      const celebrate = () => {
        if (document.querySelector("dialog[open]")) {
          window.setTimeout(celebrate, 800);
          return;
        }
        setToast(null);
        setOpen(true);
        window.setTimeout(() => confetti(window.innerWidth / 2, window.innerHeight / 3, 90), 250);
      };
      window.setTimeout(celebrate, 900);
    }
  }, []);

  useEffect(() => listen("quest", complete), [complete]);
  useEffect(() => listen("open-quests", () => setOpen(true)), []);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const go = (then: () => void) => {
    setOpen(false);
    window.setTimeout(then, 80);
  };

  return (
    <>
      <div className="play-dock">
        {toast && (
          <p className="found" role="status">
            <strong>{toast.title}</strong>
            Discovery {toast.count} of {quests.length}
          </p>
        )}
        <button
          ref={dock}
          type="button"
          className="quest-button"
          aria-haspopup="dialog"
          aria-label={`Discoveries: ${found.length} of ${quests.length}. Open the list.`}
          onClick={() => setOpen(true)}
          style={{ "--done": `${(found.length / quests.length) * 360}deg` } as CSSProperties}
        >
          <span>
            {found.length}/{quests.length}
          </span>
        </button>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={done ? "You found everything" : "Discoveries"}>
        <p>
          {done
            ? `All ${quests.length} found. You clearly sweat the details, and so does ${profile.firstName}.`
            : `This page has ${quests.length} things to play with. Can you find them all?`}
        </p>
        <ul className="quest-list">
          {quests.map((q) => {
            const has = found.includes(q.id);
            return (
              <li key={q.id} data-found={has}>
                <i aria-hidden="true" />
                <div>
                  <strong>{q.title}</strong>
                  <span>{q.hint}</span>
                </div>
                <span className="sr">{has ? "Found" : "Not found yet"}</span>
              </li>
            );
          })}
        </ul>
        <div className="modal-actions">
          {done ? (
            <button type="button" className="button button-solid" onClick={() => go(() => emit("open-brief", null))}>
              Start a project
            </button>
          ) : (
            <button type="button" className="button button-solid" onClick={() => go(() => emit("open-game", null))}>
              Play bug squash
            </button>
          )}
          <button
            type="button"
            className="button button-ghost"
            aria-pressed={sound}
            onClick={() => {
              setSound(!sound);
              setSoundState(!sound);
              blip(440, 660);
            }}
          >
            Sound: {sound ? "on" : "off"}
          </button>
        </div>
      </Modal>
    </>
  );
}
