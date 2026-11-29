"use client";

import { toggleTheme } from "@/lib/theme";

export default function ThemeToggle() {
  return (
    <button
      type="button"
      className="icon-button theme-toggle"
      aria-label="Switch between light and dark theme"
      title="Switch theme"
      onClick={(e) => {
        const box = e.currentTarget.getBoundingClientRect();
        toggleTheme(box.left + box.width / 2, box.top + box.height / 2);
      }}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <mask id="moon-cut">
          <rect width="24" height="24" fill="white" />
          <circle className="moon-bite" cx="17" cy="7" r="6" fill="black" />
        </mask>
        <circle className="orb" cx="12" cy="12" r="5" mask="url(#moon-cut)" />
        <path
          className="rays"
          d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8"
        />
      </svg>
    </button>
  );
}
