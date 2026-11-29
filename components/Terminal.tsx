"use client";

import { useEffect, useRef, useState } from "react";
import { about, disciplines, layers, profile, projects } from "@/data/profile";
import { emit, listen, showProject } from "@/lib/events";
import { moods, setMood } from "@/lib/moods";
import { toggleTheme } from "@/lib/theme";
import Modal from "./Modal";

type Line = { kind: "input" | "output"; text: string };

const greeting: Line[] = [
  { kind: "output", text: `You are talking to ${profile.firstName}'s portfolio.` },
  { kind: "output", text: "Type help, or tap a command below." },
];

const suggestions = ["help", "whoami", "play", "mood peach", "open lumen", "theme", "hire"];

export default function Terminal() {
  const [open, setOpen] = useState(false);
  const [lines, setLines] = useState<Line[]>(greeting);
  const [value, setValue] = useState("");
  const history = useRef<string[]>([]);
  const cursor = useRef(0);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => listen("open-terminal", () => setOpen(true)), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest("input, textarea, dialog");
      if (e.key === "`" && !typing) {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [lines, open]);

  /** Close first so the page can scroll and take focus again. */
  const leave = (then: () => void) => {
    setOpen(false);
    window.setTimeout(then, 80);
  };

  const run = (raw: string) => {
    const command = raw.trim();
    if (!command) return;
    history.current.push(command);
    cursor.current = history.current.length;
    setValue("");
    emit("quest", "terminal");

    const [name, ...rest] = command.toLowerCase().split(/\s+/);
    const arg = rest.join(" ");
    const out: string[] = [];

    if (name === "clear") {
      setLines([]);
      return;
    }
    if (name === "help") {
      out.push(
        "whoami          who made this",
        "projects        list the work",
        "open <project>  jump to one",
        "skills          show the stack",
        "shape <name>    reshape the art",
        "theme           light or dark",
        "mood <name>     repaint the site",
        "play            squash some bugs",
        "hire            draft a message",
        "email           show address",
        "clear, exit",
      );
    } else if (name === "whoami") {
      out.push(`${profile.firstName} ${profile.lastName}, ${profile.role.toLowerCase()}.`, profile.intro);
      about.now.forEach((n) => out.push(`${n.label}: ${n.value}`));
    } else if (name === "projects" || name === "ls") {
      projects.forEach((p) => out.push(`${p.id.padEnd(10)} ${p.kind}`));
    } else if (name === "open") {
      const found = projects.find((p) => p.id === arg || p.name.toLowerCase() === arg);
      if (found) leave(() => showProject(found.id));
      else out.push(`No project called “${arg}”. Run projects to see them.`);
    } else if (name === "skills") {
      layers.forEach((l) => out.push(`${l.name}: ${l.tools.join(", ")}`));
    } else if (name === "shape") {
      const found = disciplines.find((d) => d.id === arg);
      if (found) {
        leave(() => {
          emit("set-shape", found.id);
          window.scrollTo({ top: 0 });
        });
      } else out.push("Choose interfaces, systems or intelligence.");
    } else if (name === "theme") {
      toggleTheme(window.innerWidth / 2, window.innerHeight / 2);
      out.push("Theme switched.");
    } else if (name === "hire" || command.toLowerCase() === `sudo hire ${profile.firstName.toLowerCase()}`) {
      leave(() => emit("open-brief", null));
    } else if (name === "mood") {
      const found = moods.find((m) => m.id === arg);
      if (found) {
        setMood(found.id);
        emit("quest", "mood");
        out.push(`Mood set to ${found.name}.`);
      } else out.push(`Choose ${moods.map((m) => m.id).join(", ")}.`);
    } else if (name === "play") {
      leave(() => emit("open-game", null));
    } else if (name === "email") {
      out.push(profile.email);
    } else if (name === "exit") {
      setOpen(false);
    } else if (name === "sudo") {
      out.push(`Nice try. Run sudo hire ${profile.firstName.toLowerCase()} instead.`);
    } else {
      out.push(`${name}: command not found. Type help.`);
    }

    setLines((all) => [
      ...all,
      { kind: "input", text: command },
      ...out.map((text): Line => ({ kind: "output", text })),
    ]);
  };

  return (
    <Modal open={open} onClose={() => setOpen(false)} title="Terminal" variant="terminal">
      <div
        className="term-log"
        role="log"
        ref={(el) => {
          log.current = el;
          if (el) el.scrollTop = el.scrollHeight;
        }}
      >
        {lines.map((l, i) => (
          <p key={i} data-kind={l.kind}>
            {l.text}
          </p>
        ))}
      </div>
      <form
        className="term-prompt"
        onSubmit={(e) => {
          e.preventDefault();
          run(value);
        }}
      >
        <span aria-hidden="true">~ %</span>
        <input
          ref={input}
          autoFocus
          value={value}
          aria-label="Terminal command"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
            e.preventDefault();
            const step = e.key === "ArrowUp" ? -1 : 1;
            cursor.current = Math.max(0, Math.min(history.current.length, cursor.current + step));
            setValue(history.current[cursor.current] ?? "");
          }}
        />
        <button type="submit">Run</button>
      </form>
      <div className="term-suggest">
        {suggestions.map((s) => (
          <button key={s} type="button" onClick={() => run(s)}>
            {s}
          </button>
        ))}
      </div>
    </Modal>
  );
}
