"use client";

import { useEffect, useState } from "react";

const script =
  "Welcome back everyone. Today we are looking at how a small model can listen carefully, work offline, and keep every word on your own device.".split(
    " ",
  );

const bars = Array.from({ length: 40 }, (_, i) => ({
  height: 22 + Math.round(Math.abs(Math.sin(i * 0.7) * Math.cos(i * 0.23)) * 78),
  delay: -((i * 137) % 900),
}));

export default function Captions() {
  const [playing, setPlaying] = useState(true);
  const [large, setLarge] = useState(false);
  const [count, setCount] = useState(6);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(
      () => setCount((c) => (c >= script.length + 6 ? 1 : c + 1)),
      330,
    );
    return () => window.clearInterval(timer);
  }, [playing]);

  const visible = script.slice(Math.max(0, Math.min(count, script.length) - 11), count);

  return (
    <div className="captions" data-playing={playing}>
      <div className="wave" aria-hidden="true">
        {bars.map((b, i) => (
          <i key={i} style={{ height: `${b.height}%`, animationDelay: `${b.delay}ms` }} />
        ))}
      </div>
      <p className="caption-text" data-large={large}>
        {visible.join(" ")}
      </p>
      <div className="demo-controls">
        <button type="button" onClick={() => setPlaying(!playing)}>
          {playing ? "Pause" : "Play"}
        </button>
        <button type="button" aria-pressed={large} onClick={() => setLarge(!large)}>
          Larger captions
        </button>
      </div>
    </div>
  );
}
