"use client";

import { useEffect, useRef } from "react";
import { stickers } from "@/data/profile";
import { emit } from "@/lib/events";
import { blip } from "@/lib/sound";

type Body = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  held: boolean;
  lastX: number;
  lastY: number;
  lastT: number;
};

const tilts = [-9, 7, -5, 11];

/** Die-cut stickers over the hero. Drag one and let go to throw it. */
export default function Stickers() {
  const layer = useRef<HTMLDivElement>(null);
  const bodies = useRef<Body[]>(
    stickers.map((_, i) => ({
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      angle: tilts[i % tilts.length],
      held: false,
      lastX: 0,
      lastY: 0,
      lastT: 0,
    })),
  );
  const frame = useRef(0);

  const paint = (i: number) => {
    const el = layer.current?.children[i] as HTMLElement | undefined;
    const b = bodies.current[i];
    if (el) el.style.transform = `translate(${b.x}px, ${b.y}px) rotate(${b.angle}deg)`;
  };

  const clamp = (i: number) => {
    const area = layer.current;
    const el = area?.children[i] as HTMLElement | undefined;
    if (!area || !el) return;
    const b = bodies.current[i];
    const baseX = el.offsetLeft;
    const baseY = el.offsetTop;
    const minX = -baseX + 6;
    const maxX = area.clientWidth - baseX - el.offsetWidth - 6;
    const minY = -baseY + 70;
    const maxY = area.clientHeight - baseY - el.offsetHeight - 6;
    if (b.x < minX || b.x > maxX) {
      b.x = Math.max(minX, Math.min(maxX, b.x));
      b.vx *= -0.72;
    }
    if (b.y < minY || b.y > maxY) {
      b.y = Math.max(minY, Math.min(maxY, b.y));
      b.vy *= -0.72;
    }
  };

  const glide = () => {
    let moving = false;
    bodies.current.forEach((b, i) => {
      if (b.held || Math.hypot(b.vx, b.vy) < 0.15) return;
      moving = true;
      b.x += b.vx;
      b.y += b.vy;
      b.angle += b.vx * 0.55;
      b.vx *= 0.955;
      b.vy *= 0.955;
      clamp(i);
      paint(i);
    });
    frame.current = moving ? requestAnimationFrame(glide) : 0;
  };

  useEffect(() => {
    const onResize = () =>
      bodies.current.forEach((_, i) => {
        clamp(i);
        paint(i);
      });
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
    // The helpers only read refs, so one subscription is enough.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const release = (i: number) => {
    const b = bodies.current[i];
    if (!b.held) return;
    b.held = false;
    // A pause before letting go means "put it here", not "throw it".
    if (performance.now() - b.lastT > 90 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      b.vx = b.vy = 0;
    } else if (Math.hypot(b.vx, b.vy) > 4) {
      emit("quest", "sticker");
      blip(330, 495);
    }
    if (!frame.current) frame.current = requestAnimationFrame(glide);
  };

  return (
    <div className="stickers" ref={layer}>
      {stickers.map((s, i) => (
        <button
          key={s.text}
          type="button"
          className="sticker"
          data-tone={s.tone}
          data-shape={s.shape}
          style={{ transform: `rotate(${tilts[i % tilts.length]}deg)` }}
          aria-label={`Sticker: ${s.text}. Drag it, or move it with the arrow keys.`}
          onPointerDown={(e) => {
            const b = bodies.current[i];
            b.held = true;
            b.vx = b.vy = 0;
            b.lastX = e.clientX;
            b.lastY = e.clientY;
            b.lastT = performance.now();
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            const b = bodies.current[i];
            if (!b.held) return;
            const now = performance.now();
            const step = Math.max(8, now - b.lastT);
            const dx = e.clientX - b.lastX;
            const dy = e.clientY - b.lastY;
            b.x += dx;
            b.y += dy;
            b.vx = Math.max(-38, Math.min(38, (dx / step) * 16));
            b.vy = Math.max(-38, Math.min(38, (dy / step) * 16));
            b.lastX = e.clientX;
            b.lastY = e.clientY;
            b.lastT = now;
            clamp(i);
            paint(i);
          }}
          onPointerUp={() => release(i)}
          onPointerCancel={() => release(i)}
          onKeyDown={(e) => {
            const moves: Record<string, [number, number]> = {
              ArrowLeft: [-24, 0],
              ArrowRight: [24, 0],
              ArrowUp: [0, -24],
              ArrowDown: [0, 24],
            };
            const move = moves[e.key];
            if (!move) return;
            e.preventDefault();
            bodies.current[i].x += move[0];
            bodies.current[i].y += move[1];
            clamp(i);
            paint(i);
            emit("quest", "sticker");
          }}
        >
          <span>{s.text}</span>
        </button>
      ))}
    </div>
  );
}
