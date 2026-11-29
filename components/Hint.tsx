"use client";

import { useEffect, useState } from "react";
import { quests } from "@/data/profile";
import { emit, listen } from "@/lib/events";

const KEY = "welcome-seen";

/** A one-time popup that invites visitors to explore. */
export default function Hint() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    // Opening anything means the visitor is already exploring.
    const offQuest = listen("quest", () => dismiss());
    try {
      if (sessionStorage.getItem(KEY)) return offQuest;
    } catch {
      /* Storage is unavailable, so the hint simply shows again next time. */
    }
    const timer = window.setTimeout(() => {
      if (!document.querySelector("dialog[open]")) setShow(true);
    }, 4500);
    // Step aside on its own if it is ignored.
    const expiry = window.setTimeout(() => dismiss(), 16_000);
    const off = listen("open-quests", () => dismiss());
    return () => {
      window.clearTimeout(expiry);
      window.clearTimeout(timer);
      off();
      offQuest();
    };
  }, []);

  function dismiss() {
    setShow(false);
    try {
      sessionStorage.setItem(KEY, "1");
    } catch {
      /* Nothing to remember. */
    }
  }

  if (!show) return null;

  return (
    <aside className="hint" aria-label="Tip">
      <p>
        <strong>This portfolio plays back.</strong>
        There are {quests.length} things to discover. Can you find them all?
      </p>
      <div>
        <button
          type="button"
          className="button button-solid"
          onClick={() => {
            dismiss();
            emit("open-quests", null);
          }}
        >
          Show me
        </button>
        <button type="button" className="button button-ghost" onClick={dismiss}>
          Not now
        </button>
      </div>
    </aside>
  );
}
