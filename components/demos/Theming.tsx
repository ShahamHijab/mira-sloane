"use client";

import { useState, type CSSProperties } from "react";

export default function Theming() {
  const [hue, setHue] = useState(268);
  const [radius, setRadius] = useState(14);
  const [on, setOn] = useState(true);

  return (
    <div
      className="theming"
      style={{ "--h": hue, "--r": `${radius}px` } as CSSProperties}
    >
      <div className="sample">
        <div className="sample-row">
          <strong>Notifications</strong>
          <button
            type="button"
            role="switch"
            aria-checked={on}
            aria-label="Notifications"
            className="switch"
            onClick={() => setOn(!on)}
          >
            <i />
          </button>
        </div>
        <p>{on ? "You will hear from us when a build finishes." : "Quiet mode is on."}</p>
        <div className="sample-row">
          <span className="sample-primary">Primary</span>
          <span className="sample-secondary">Secondary</span>
        </div>
        <div className="swatches" aria-hidden="true">
          {[94, 82, 66, 50, 36, 24].map((l) => (
            <i key={l} style={{ background: `hsl(${hue} 74% ${l}%)` }} />
          ))}
        </div>
      </div>
      <div className="sliders">
        <label>
          Brand hue
          <input type="range" min="0" max="359" value={hue} onChange={(e) => setHue(+e.target.value)} />
        </label>
        <label>
          Corner radius
          <input type="range" min="0" max="26" value={radius} onChange={(e) => setRadius(+e.target.value)} />
        </label>
      </div>
    </div>
  );
}
