"use client";

import { useEffect, useRef } from "react";
import type { ShapeId } from "@/data/profile";
import { emit } from "@/lib/events";
import { blip } from "@/lib/sound";

/**
 * A dependency-free 3D sculpture on a 2D canvas. The same grid of points is
 * mapped onto three surfaces, and changing discipline morphs between them.
 */

const RINGS = 36;
const SEGMENTS = 150;
const COUNT = RINGS * (SEGMENTS + 1);
const TAU = Math.PI * 2;

function build(shape: ShapeId, seed: number): Float32Array {
  // Seed 0 is the signature form. Each remix picks new proportions.
  const petals = seed ? 3 + ((seed * 3) % 7) : 5;
  const curl = seed ? ((seed * 1.7) % 5) - 2 : 1.7;
  const twist = seed ? 2 + ((seed * 2) % 6) : 3;
  const waves = seed ? 3 + ((seed * 5) % 7) : 6;
  const out = new Float32Array(COUNT * 3);
  let n = 0;
  for (let i = 0; i < RINGS; i++) {
    const v = i / (RINGS - 1);
    for (let j = 0; j <= SEGMENTS; j++) {
      const u = (j / SEGMENTS) * TAU;
      let x = 0;
      let y = 0;
      let z = 0;
      if (shape === "interfaces") {
        // A flower: five petals that twist and curl as they open.
        const petal = Math.pow(Math.abs(Math.sin(u * (petals / 2) + v * curl)), 0.55);
        const r = (0.08 + 1.08 * v) * (0.62 + 0.38 * petal);
        x = Math.cos(u) * r;
        z = Math.sin(u) * r;
        y = 0.55 * Math.pow(v, 2.2) * (0.35 + petal) - 0.28 + 0.07 * Math.sin(u * petals + v * 9) * v;
      } else if (shape === "systems") {
        // A twisted torus: many loops feeding one another.
        const phi = v * TAU * (35 / 36) + u * twist;
        const tube = 0.36 + 0.05 * Math.sin(u * twist * 2);
        const r = 0.78 + tube * Math.cos(phi);
        x = Math.cos(u) * r;
        z = Math.sin(u) * r;
        y = tube * Math.sin(phi);
      } else {
        // A rippling sphere: signals travelling over a network.
        const theta = 0.04 + v * (Math.PI - 0.08);
        const r = 0.93 + 0.15 * Math.sin(u * waves + theta * 2) * Math.sin(theta * (waves - 1));
        x = r * Math.sin(theta) * Math.cos(u);
        y = r * Math.cos(theta);
        z = r * Math.sin(theta) * Math.sin(u);
      }
      out[n++] = x;
      out[n++] = y;
      out[n++] = z;
    }
  }
  return out;
}

export default function Bloom({ shape, seed }: { shape: ShapeId; seed: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const targetRef = useRef<Float32Array | null>(null);
  const wakeRef = useRef<() => void>(() => {});

  useEffect(() => {
    targetRef.current = build(shape, seed);
    wakeRef.current();
  }, [shape, seed]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = motion.matches;

    // Start as a scattered cloud so the first load assembles the sculpture.
    const points = new Float32Array(COUNT * 3);
    for (let i = 0; i < points.length; i++) points[i] = (Math.random() - 0.5) * 3.4;

    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = true;
    let spin = 0.4;
    let tilt = 0.82;
    let tiltGoal = 0.82;
    let velocity = 0;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let clock = 0;
    let hoverX = -9999;
    let hoverY = -9999;
    let travelled = 0;
    let pulse: { x: number; y: number; age: number } | null = null;
    let colors: string[] = [];
    let dark = false;

    const readColors = () => {
      const style = getComputedStyle(document.documentElement);
      dark = document.documentElement.getAttribute("data-theme") === "dark";
      colors = ["--violet", "--orchid", "--aqua"].map((k) => style.getPropertyValue(k).trim());
    };

    const draw = () => {
      if (!width || !height || colors.length < 3) return;
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = dark ? "lighter" : "source-over";

      const gradient = ctx.createLinearGradient(width * 0.12, height * 0.15, width * 0.88, height * 0.85);
      gradient.addColorStop(0, colors[2]);
      gradient.addColorStop(0.5, colors[0]);
      gradient.addColorStop(1, colors[1]);
      ctx.strokeStyle = gradient;
      ctx.fillStyle = gradient;

      const scale = Math.min(width, height) * 0.37;
      const reach = Math.min(width, height) * 0.24;
      const turned = spin + (reduced ? 0 : window.scrollY * 0.0032);
      const cy = Math.cos(turned);
      const sy = Math.sin(turned);
      const cx = Math.cos(tilt);
      const sx = Math.sin(tilt);

      for (let i = 0; i < RINGS; i++) {
        ctx.beginPath();
        const dots: number[] = [];
        for (let j = 0; j <= SEGMENTS; j++) {
          const k = (i * (SEGMENTS + 1) + j) * 3;
          const x = points[k];
          const y = points[k + 1];
          const z = points[k + 2];
          const rx = x * cy - z * sy;
          const rz = x * sy + z * cy;
          const ry = y * cx - rz * sx;
          const depth = y * sx + rz * cx;
          const p = 3.6 / (3.6 - depth);
          let px = width / 2 + rx * scale * p;
          let py = height / 2 - ry * scale * p;

          // Lines lean away from the pointer.
          const hx = px - hoverX;
          const hy = py - hoverY;
          const near = hx * hx + hy * hy;
          if (near < reach * reach && near > 0.01) {
            const d = Math.sqrt(near);
            const push = Math.pow(1 - d / reach, 2) * reach * 0.42;
            px += (hx / d) * push;
            py += (hy / d) * push;
          }
          // A tap sends a ring travelling outwards.
          if (pulse) {
            const wx = px - pulse.x;
            const wy = py - pulse.y;
            const d = Math.hypot(wx, wy) || 1;
            const gap = d - pulse.age * 0.65;
            if (Math.abs(gap) < 46) {
              const kick = Math.cos((gap / 46) * (Math.PI / 2)) * 24 * Math.max(0, 1 - pulse.age / 1100);
              px += (wx / d) * kick;
              py += (wy / d) * kick;
            }
          }
          if (j === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
          if ((j + i * 7) % 25 === 0) dots.push(px, py, p);
        }
        ctx.lineWidth = 0.85;
        ctx.globalAlpha = (dark ? 0.3 : 0.42) + 0.28 * (i / RINGS);
        ctx.stroke();

        ctx.globalAlpha = 0.9;
        for (let d = 0; d < dots.length; d += 3) {
          const size = Math.max(0.6, (dots[d + 2] - 0.65) * 2.6);
          ctx.fillRect(dots[d] - size / 2, dots[d + 1] - size / 2, size, size);
        }
      }
      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      frame = 0;
      const dt = Math.min(40, clock ? now - clock : 16);
      clock = now;
      const target = targetRef.current;
      let moving = false;
      if (target) {
        const ease = reduced ? 1 : 1 - Math.pow(0.9955, dt);
        for (let i = 0; i < points.length; i++) {
          const gap = target[i] - points[i];
          points[i] += gap * ease;
          if (!moving && Math.abs(gap) > 0.002) moving = true;
        }
      }
      if (!reduced && !dragging) {
        spin += dt * 0.00016 + velocity;
        velocity *= 0.93;
      }
      tilt += (tiltGoal - tilt) * (reduced ? 1 : 0.08);
      if (pulse) {
        pulse.age += dt;
        if (pulse.age > 1100) pulse = null;
      }
      draw();
      const keepGoing = !reduced || moving || dragging;
      if (visible && keepGoing) frame = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (!frame && visible) {
        clock = 0;
        frame = requestAnimationFrame(tick);
      }
    };
    wakeRef.current = wake;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      // Layout size ignores the scale applied while scrolling.
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw();
      wake();
    };

    const local = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - box.left) / box.width) * canvas.clientWidth,
        y: ((e.clientY - box.top) / box.height) * canvas.clientHeight,
      };
    };
    const onLeave = () => {
      hoverX = hoverY = -9999;
      wake();
    };
    const onDown = (e: PointerEvent) => {
      travelled = 0;
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      velocity = 0;
      canvas.setPointerCapture(e.pointerId);
      wake();
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && !reduced) {
        ({ x: hoverX, y: hoverY } = local(e));
        wake();
      }
      if (!dragging) return;
      const dx = e.clientX - lastX;
      travelled += Math.abs(dx) + Math.abs(e.clientY - lastY);
      spin -= dx * 0.006;
      velocity = -dx * 0.0008;
      if (e.pointerType === "mouse") {
        tiltGoal = Math.max(-0.2, Math.min(1.45, tiltGoal + (e.clientY - lastY) * 0.006));
      }
      lastX = e.clientX;
      lastY = e.clientY;
      wake();
    };
    const onUp = (e: PointerEvent) => {
      if (dragging && travelled < 6) {
        if (!reduced) pulse = { ...local(e), age: 0 };
        emit("quest", "pulse");
        blip(196, 294);
      }
      dragging = false;
      wake();
    };
    const onCancel = () => {
      dragging = false;
    };
    const onMotionChange = () => {
      reduced = motion.matches;
      wake();
    };

    readColors();
    const themeWatcher = new MutationObserver(() => {
      readColors();
      draw();
    });
    themeWatcher.observe(document.documentElement, { attributeFilter: ["data-theme", "data-mood"] });

    const sizeWatcher = new ResizeObserver(resize);
    sizeWatcher.observe(canvas);

    // Stop rendering while the sculpture is scrolled out of view.
    const viewWatcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
      else if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    });
    viewWatcher.observe(canvas);

    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onCancel);
    canvas.addEventListener("pointerleave", onLeave);
    motion.addEventListener("change", onMotionChange);
    resize();

    return () => {
      cancelAnimationFrame(frame);
      frame = 0;
      themeWatcher.disconnect();
      sizeWatcher.disconnect();
      viewWatcher.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onCancel);
      canvas.removeEventListener("pointerleave", onLeave);
      motion.removeEventListener("change", onMotionChange);
      wakeRef.current = () => {};
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="bloom"
      role="img"
      aria-label={`Rotating line sculpture representing ${shape}`}
    />
  );
}
