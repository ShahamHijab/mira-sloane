"use client";

import { useEffect, useRef } from "react";
import { emit } from "@/lib/events";
import { blip } from "@/lib/sound";

type Ball = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  held: boolean;
  lastX: number;
  lastY: number;
};

/** The tools of a layer as bubbles with gravity. Grab one and fling it. */
export default function Bubbles({ tools }: { tools: string[] }) {
  const pit = useRef<HTMLDivElement>(null);
  const balls = useRef<Ball[]>([]);
  const wake = useRef<() => void>(() => {});

  useEffect(() => {
    const area = pit.current;
    if (!area) return;
    const nodes = Array.from(area.querySelectorAll<HTMLElement>(".bubble"));
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let visible = false;
    let quiet = 0;
    let width = area.clientWidth;

    const size = (text: string) => {
      const base = Math.min(56, 31 + text.length * 2.1);
      return width < 420 ? base * 0.84 : base;
    };

    balls.current = tools.map((tool, i) => {
      const r = size(tool);
      const slot = (i + 0.5) / tools.length;
      nodes[i].style.width = nodes[i].style.height = `${r * 2}px`;
      return {
        x: r + slot * Math.max(0, width - r * 2),
        y: -r - i * 55,
        vx: (Math.random() - 0.5) * 3,
        vy: 0,
        r,
        held: false,
        lastX: 0,
        lastY: 0,
      };
    });

    const step = () => {
      const height = area.clientHeight;
      const all = balls.current;
      let energy = 0;
      for (const b of all) {
        if (b.held) continue;
        b.vy += 0.42;
        b.vx *= 0.99;
        b.vy *= 0.99;
        b.x += b.vx;
        b.y += b.vy;
      }
      // A few passes keep stacked bubbles from sinking into each other.
      for (let pass = 0; pass < 4; pass++) {
        for (let i = 0; i < all.length; i++) {
          const a = all[i];
          for (let j = i + 1; j < all.length; j++) {
            const b = all[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const d = Math.hypot(dx, dy) || 0.01;
            const overlap = a.r + b.r - d;
            if (overlap <= 0) continue;
            const nx = dx / d;
            const ny = dy / d;
            const shareA = a.held ? 0 : b.held ? 1 : 0.5;
            a.x -= nx * overlap * shareA;
            a.y -= ny * overlap * shareA;
            b.x += nx * overlap * (1 - shareA);
            b.y += ny * overlap * (1 - shareA);
            const closing = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
            if (closing < 0) {
              const push = closing * 0.8;
              if (!a.held) {
                a.vx += nx * push * shareA;
                a.vy += ny * push * shareA;
              }
              if (!b.held) {
                b.vx -= nx * push * (1 - shareA);
                b.vy -= ny * push * (1 - shareA);
              }
            }
          }
          if (a.x < a.r || a.x > width - a.r) {
            a.x = Math.max(a.r, Math.min(width - a.r, a.x));
            a.vx *= -0.65;
          }
          if (a.y > height - a.r) {
            a.y = height - a.r;
            a.vy = Math.abs(a.vy) < 1 ? 0 : a.vy * -0.55;
            a.vx *= 0.96;
          }
        }
      }
      all.forEach((b, i) => {
        energy += b.held ? 10 : Math.abs(b.vx) + Math.abs(b.vy);
        nodes[i].style.transform = `translate(${b.x - b.r}px, ${b.y - b.r}px)`;
      });
      return energy;
    };

    // Below this much total movement the pit counts as settled.
    const stillness = tools.length * 0.55;

    const tick = () => {
      const energy = step();
      quiet = energy < stillness ? quiet + 1 : 0;
      frame = visible && quiet < 60 ? requestAnimationFrame(tick) : 0;
    };

    wake.current = () => {
      quiet = 0;
      if (calm) {
        for (let i = 0; i < 240; i++) step();
      } else if (!frame && visible) {
        frame = requestAnimationFrame(tick);
      }
    };

    if (calm) wake.current();

    const seen = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) wake.current();
        else {
          cancelAnimationFrame(frame);
          frame = 0;
        }
      },
      { threshold: 0.2 },
    );
    seen.observe(area);

    const resized = new ResizeObserver(() => {
      width = area.clientWidth;
      wake.current();
    });
    resized.observe(area);

    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      resized.disconnect();
    };
  }, [tools]);

  const drop = (i: number) => {
    const b = balls.current[i];
    if (!b?.held) return;
    b.held = false;
    if (Math.hypot(b.vx, b.vy) > 3) {
      emit("quest", "bubble");
      blip(262, 392);
    }
    wake.current();
  };

  const shake = () => {
    balls.current.forEach((b) => {
      b.vx = (Math.random() - 0.5) * 22;
      b.vy = -8 - Math.random() * 12;
    });
    emit("quest", "bubble");
    blip(392, 523, 392);
    wake.current();
  };

  return (
    <div className="playground">
      <ul className="sr" aria-label="Tools">
        {tools.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      <div className="pit" ref={pit} aria-hidden="true">
        {tools.map((t, i) => (
          <div
            key={t}
            className="bubble"
            data-tone={i % 3}
            onPointerDown={(e) => {
              const b = balls.current[i];
              if (!b) return;
              b.held = true;
              b.vx = b.vy = 0;
              b.lastX = e.clientX;
              b.lastY = e.clientY;
              e.currentTarget.setPointerCapture(e.pointerId);
              wake.current();
            }}
            onPointerMove={(e) => {
              const b = balls.current[i];
              if (!b?.held) return;
              const dx = e.clientX - b.lastX;
              const dy = e.clientY - b.lastY;
              b.x += dx;
              b.y += dy;
              b.vx = Math.max(-30, Math.min(30, dx));
              b.vy = Math.max(-30, Math.min(30, dy));
              b.lastX = e.clientX;
              b.lastY = e.clientY;
              wake.current();
            }}
            onPointerUp={() => drop(i)}
            onPointerCancel={() => drop(i)}
          >
            {t}
          </div>
        ))}
      </div>
      <button type="button" className="button button-ghost shake" onClick={shake}>
        Shake the stack
      </button>
    </div>
  );
}
