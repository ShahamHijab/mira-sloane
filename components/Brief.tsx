"use client";

import { useEffect, useState, type FormEvent } from "react";
import { briefOptions, profile } from "@/data/profile";
import { composeBrief, limits } from "@/lib/brief";
import { confetti } from "@/lib/confetti";
import { listen } from "@/lib/events";
import { blip } from "@/lib/sound";
import Modal from "./Modal";

type State = "writing" | "sending" | "sent";

const problems: Record<string, string> = {
  "not-configured":
    "Sending from this page isn’t switched on yet. Use your email app or copy the message.",
  "too-many": "That’s several messages in a short time. Wait ten minutes, or use your email app.",
  invalid: "Check your name and email address, then send again.",
  "send-failed": "The message didn’t send. Try again, or use your email app.",
};

export default function BriefPopup() {
  const [open, setOpen] = useState(false);
  const [need, setNeed] = useState(briefOptions.needs[0]);
  const [timing, setTiming] = useState(briefOptions.timing[0]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [website, setWebsite] = useState("");
  const [state, setState] = useState<State>("writing");
  const [status, setStatus] = useState("");

  useEffect(
    () =>
      listen("open-brief", () => {
        setStatus("");
        setState((s) => (s === "sent" ? "writing" : s));
        setOpen(true);
      }),
    [],
  );

  const brief = { name, email, need, timing, note };
  const { subject, message } = composeBrief(brief, profile.firstName);

  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (state === "sending") return;
    setState("sending");
    setStatus("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...brief, website }),
        signal: AbortSignal.timeout(15_000),
      });
      const result = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !result.ok) {
        setState("writing");
        setStatus(problems[result.error ?? ""] ?? problems["send-failed"]);
        return;
      }
      setState("sent");
      setNote("");
      confetti(window.innerWidth / 2, window.innerHeight / 2, 60);
      blip(523, 659, 784, 1047);
    } catch {
      setState("writing");
      setStatus(problems["send-failed"]);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`To: ${profile.email}\nSubject: ${subject}\n\n${message}`);
      setStatus("Message copied.");
    } catch {
      setStatus("Copying is blocked here. Select the preview text instead.");
    }
  };

  const group = (label: string, options: string[], value: string, pick: (v: string) => void) => (
    <fieldset>
      <legend>{label}</legend>
      {options.map((o) => (
        <button key={o} type="button" aria-pressed={o === value} onClick={() => pick(o)}>
          {o}
        </button>
      ))}
    </fieldset>
  );

  return (
    <Modal open={open} onClose={() => setOpen(false)} title="Start a project">
      {state === "sent" ? (
        <div className="sent" role="status">
          <h3>Message sent</h3>
          <p>
            Thanks, {name.trim()}. {profile.firstName} will reply to {email.trim()}.
          </p>
          <button type="button" className="button button-solid" onClick={() => setOpen(false)}>
            Done
          </button>
        </div>
      ) : (
        <form className="brief-send" onSubmit={send}>
          <div className="brief">
            <div className="brief-form">
              {group("What do you need?", briefOptions.needs, need, setNeed)}
              {group("When would you start?", briefOptions.timing, timing, setTiming)}
              <label>
                Your name
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                  maxLength={limits.name}
                  // Rejects a name made only of spaces.
                  pattern=".*\S.*"
                  required
                />
              </label>
              <label>
                Your email
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  maxLength={limits.email}
                  required
                />
              </label>
              <label>
                Anything else?
                <textarea
                  rows={3}
                  value={note}
                  maxLength={limits.note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </label>
              <input
                className="trap"
                name="website"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
              />
            </div>
            <div className="brief-preview">
              <p className="brief-subject">{subject}</p>
              <p className="brief-message">{message}</p>
            </div>
          </div>
          <div className="modal-actions">
            <button type="submit" className="button button-solid" disabled={state === "sending"}>
              {state === "sending" ? "Sending…" : "Send message"}
            </button>
            <a
              className="button button-ghost"
              href={`mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`}
            >
              Open in my email app
            </a>
            <button type="button" className="button button-ghost" onClick={copy}>
              Copy message
            </button>
            <p role="status">{status}</p>
          </div>
        </form>
      )}
    </Modal>
  );
}
