"use client";

import { useEffect, useRef } from "react";

/**
 * Drives every scroll animation. Any element with `data-scroll` receives a
 * `--p` value from 0 to 1, and app/globals.css decides what that looks like.
 * Scrolling back up plays each animation in reverse.
 *
 *   data-scroll="hero"    0 at the top of the page, 1 once the hero has left
 *   data-scroll="enter"   fills while the element rises into view
 *   data-scroll="draw"    follows the element past a line low on the screen
 *   data-scroll="pass"    runs for as long as the element is on screen
 *
 * "enter" accepts data-from and data-to: where the element's top edge sits,
 * as a fraction of the screen height, when the animation starts and ends.
 */
export default function ScrollFx() {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    const clear = () => {
      root.removeAttribute("data-motion");
      document.querySelectorAll<HTMLElement>("[data-scroll]").forEach((el) => el.style.removeProperty("--p"));
    };

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const screen = window.innerHeight;
      const end = Math.max(1, root.scrollHeight - screen);
      if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, y / end)})`;
      if (calm.matches) return clear();

      // Read every position first, then write, to avoid repeated layout work.
      const next = Array.from(document.querySelectorAll<HTMLElement>("[data-scroll]"), (el) => {
        const box = el.getBoundingClientRect();
        const top = box.top + y;
        let from = 0;
        let to = 1;
        switch (el.dataset.scroll) {
          case "hero":
            to = box.height * 0.75;
            break;
          case "draw":
            from = top - screen * 0.86;
            to = from + box.height;
            break;
          case "pass":
            from = top - screen;
            to = top + box.height;
            break;
          default:
            from = top - screen * Number(el.dataset.from ?? 0.96);
            to = top - screen * Number(el.dataset.to ?? 0.5);
        }
        // Content near the bottom must still be able to finish.
        to = Math.min(to, end);
        const p = to <= from ? Number(y >= to) : Math.max(0, Math.min(1, (y - from) / (to - from)));
        return [el, p.toFixed(4)] as const;
      });

      for (const [el, p] of next) {
        if (el.style.getPropertyValue("--p") !== p) el.style.setProperty("--p", p);
      }
      root.setAttribute("data-motion", "on");
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    calm.addEventListener("change", schedule);
    // Section heights change as visitors interact, so measure again.
    const watcher = new ResizeObserver(schedule);
    watcher.observe(document.body);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      calm.removeEventListener("change", schedule);
      watcher.disconnect();
      clear();
    };
  }, []);

  return <div className="progress" ref={bar} aria-hidden="true" />;
}
