"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { profile, sections } from "@/data/profile";
import { emit } from "@/lib/events";
import { moods, setMood } from "@/lib/moods";
import { toggleTheme } from "@/lib/theme";

type Command = { label: string; run: () => void };

export default function CommandMenu() {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);

  const commands = useMemo<Command[]>(
    () => [
      ...sections.map((s) => ({
        label: `Go to ${s.label.toLowerCase()}`,
        run: () => document.getElementById(s.id)?.scrollIntoView(),
      })),
      { label: "Open terminal", run: () => emit("open-terminal", null) },
      { label: "Start a project", run: () => emit("open-brief", null) },
      { label: "Switch theme", run: () => toggleTheme() },
      { label: "Play bug squash", run: () => emit("open-game", null) },
      { label: "Show discoveries", run: () => emit("open-quests", null) },
      ...moods.map((m) => ({
        label: `Mood: ${m.name}`,
        run: () => {
          setMood(m.id);
          emit("quest", "mood");
        },
      })),
      {
        label: "Write an email",
        run: () => {
          window.location.href = `mailto:${profile.email}`;
        },
      },
      ...profile.links.map((l) => ({
        label: `Open ${l.label}`,
        run: () => {
          window.open(l.href, "_blank", "noopener,noreferrer");
        },
      })),
    ],
    [],
  );

  const results = commands.filter((c) => c.label.toLowerCase().includes(query.trim().toLowerCase()));

  const open = useCallback(() => {
    if (dialog.current?.open) return;
    setQuery("");
    setIndex(0);
    dialog.current?.showModal();
    input.current?.focus();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (dialog.current?.open) dialog.current.close();
        else open();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const choose = (command?: Command) => {
    if (!command) return;
    dialog.current?.close();
    // Wait for the dialog to release focus and scroll lock.
    requestAnimationFrame(command.run);
  };

  return (
    <>
      <button type="button" className="command-button" onClick={open} aria-haspopup="dialog">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="6.5" />
          <path d="M16 16l4.5 4.5" />
        </svg>
        <span>Jump to</span>
        <kbd>Ctrl K</kbd>
      </button>

      <dialog
        ref={dialog}
        className="command"
        aria-label="Command menu"
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <div className="command-body">
          <input
            ref={input}
            value={query}
            placeholder="Type a command"
            aria-label="Search commands"
            onChange={(e) => {
              setQuery(e.target.value);
              setIndex(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setIndex((i) => (results.length ? (i + 1) % results.length : 0));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setIndex((i) => (results.length ? (i - 1 + results.length) % results.length : 0));
              } else if (e.key === "Enter") {
                e.preventDefault();
                choose(results[index]);
              }
            }}
          />
          <ul>
            {results.map((c, i) => (
              <li key={c.label}>
                <button
                  type="button"
                  data-active={i === index}
                  onMouseMove={() => setIndex(i)}
                  onClick={() => choose(c)}
                >
                  {c.label}
                </button>
              </li>
            ))}
          </ul>
          {results.length === 0 && (
            <p className="command-empty">No match. Try “work” or “theme”.</p>
          )}
        </div>
      </dialog>
    </>
  );
}
