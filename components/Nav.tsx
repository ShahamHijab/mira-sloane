"use client";

import { useEffect, useState } from "react";
import { profile, sections } from "@/data/profile";
import CommandMenu from "./CommandMenu";
import MoodPicker from "./MoodPicker";
import { emit } from "@/lib/events";
import ThemeToggle from "./ThemeToggle";

export default function Nav() {
  const [active, setActive] = useState("");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.4;
      const atEnd =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      let current = "";
      for (const { id } of sections) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      setScrolled(window.scrollY > 40);
      setActive(atEnd ? sections[sections.length - 1].id : current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <>
      <header className="topbar" data-scrolled={scrolled}>
        <a href="#top" className="brand">
          <svg viewBox="0 0 64 64" aria-hidden="true">
            <ellipse cx="32" cy="32" rx="27" ry="11" />
            <ellipse cx="32" cy="32" rx="27" ry="11" transform="rotate(60 32 32)" />
            <ellipse cx="32" cy="32" rx="27" ry="11" transform="rotate(120 32 32)" />
          </svg>
          <span>
            {profile.firstName} {profile.lastName}
          </span>
        </a>
        <div className="topbar-actions">
          <button
            type="button"
            className="icon-button"
            aria-label="Open terminal"
            title="Open terminal"
            aria-haspopup="dialog"
            onClick={() => emit("open-terminal", null)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 7l5 5-5 5M12.5 17H19" />
            </svg>
          </button>
          <CommandMenu />
          <MoodPicker />
          <ThemeToggle />
        </div>
      </header>

      <nav className="dock" aria-label="Sections">
        {sections.map((s) => (
          <a key={s.id} href={`#${s.id}`} aria-current={active === s.id ? "true" : undefined}>
            {s.label}
          </a>
        ))}
      </nav>
    </>
  );
}
