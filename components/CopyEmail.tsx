"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { profile } from "@/data/profile";
import { confetti } from "@/lib/confetti";
import { blip } from "@/lib/sound";

export default function CopyEmail({ className = "" }: { className?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async (e: MouseEvent<HTMLButtonElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    try {
      await navigator.clipboard.writeText(profile.email);
      setState("copied");
      confetti(box.left + box.width / 2, box.top, 24);
      blip(523, 784);
    } catch {
      setState("failed");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 3200);
  };

  return (
    <button type="button" className={`button button-ghost ${className}`} onClick={copy}>
      <span aria-live="polite">
        {state === "idle" && "Copy email"}
        {state === "copied" && "Email copied"}
        {state === "failed" && profile.email}
      </span>
    </button>
  );
}
