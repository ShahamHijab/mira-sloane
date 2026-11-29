"use client";

import { useEffect, useState } from "react";
import { briefOptions, profile } from "@/data/profile";
import { listen } from "@/lib/events";
import Modal from "./Modal";

export default function Brief() {
  const [open, setOpen] = useState(false);
  const [need, setNeed] = useState(briefOptions.needs[0]);
  const [timing, setTiming] = useState(briefOptions.timing[0]);
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [status, setStatus] = useState("");

  useEffect(
    () =>
      listen("open-brief", () => {
        setStatus("");
        setOpen(true);
      }),
    [],
  );

  const subject = `${need} enquiry${name.trim() ? ` from ${name.trim()}` : ""}`;
  const message = [
    `Hi ${profile.firstName},`,
    "",
    `I would like to talk about: ${need.toLowerCase()}.`,
    `Timing: ${timing.toLowerCase()}.`,
    ...(note.trim() ? ["", note.trim()] : []),
    "",
    name.trim() || "[your name]",
  ].join("\n");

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
      <div className="brief">
        <div className="brief-form">
          {group("What do you need?", briefOptions.needs, need, setNeed)}
          {group("When would you start?", briefOptions.timing, timing, setTiming)}
          <label>
            Your name
            <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
          </label>
          <label>
            Anything else?
            <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
          </label>
        </div>
        <div className="brief-preview">
          <p className="brief-subject">{subject}</p>
          <p className="brief-message">{message}</p>
        </div>
      </div>
      <div className="modal-actions">
        <a
          className="button button-solid"
          href={`mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`}
        >
          Open in my email app
        </a>
        <button type="button" className="button button-ghost" onClick={copy}>
          Copy message
        </button>
        <p role="status">{status}</p>
      </div>
    </Modal>
  );
}
