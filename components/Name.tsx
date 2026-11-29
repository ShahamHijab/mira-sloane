"use client";

import { useRef, type PointerEvent } from "react";

/** The name as type you can touch: letters grow heavier near the pointer. */
export default function Name({ first, last }: { first: string; last: string }) {
  const heading = useRef<HTMLHeadingElement>(null);

  const letters = () => heading.current?.querySelectorAll<HTMLElement>("span span") ?? [];

  const onMove = (e: PointerEvent) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    letters().forEach((el) => {
      const box = el.getBoundingClientRect();
      const d = Math.hypot(e.clientX - (box.left + box.width / 2), e.clientY - (box.top + box.height / 2));
      const pull = Math.max(0, 1 - d / 190);
      // The light first name gets bolder, the bold surname gets lighter.
      const isFirst = el.parentElement === heading.current?.firstElementChild;
      el.style.fontWeight = String(Math.round(isFirst ? 180 + pull * 700 : 760 - pull * 580));
    });
  };

  const reset = () => letters().forEach((el) => (el.style.fontWeight = ""));

  return (
    <h1
      ref={heading}
      aria-label={`${first} ${last}`}
      onPointerMove={onMove}
      onPointerLeave={reset}
      onPointerCancel={reset}
      onPointerUp={(e) => {
        if (e.pointerType !== "mouse") reset();
      }}
    >
      {[first, last].map((word) => (
        <span key={word} aria-hidden="true">
          {Array.from(word).map((letter, i) => (
            <span key={i}>{letter}</span>
          ))}
        </span>
      ))}
    </h1>
  );
}
