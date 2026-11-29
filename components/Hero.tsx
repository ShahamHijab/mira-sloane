"use client";

import { useEffect, useState } from "react";
import { disciplines, profile, type ShapeId } from "@/data/profile";
import { listen } from "@/lib/events";
import Bloom from "./Bloom";
import CopyEmail from "./CopyEmail";
import Name from "./Name";
import Stickers from "./Stickers";
import { blip } from "@/lib/sound";

export default function Hero() {
  const [shape, setShape] = useState<ShapeId>("interfaces");
  const [seed, setSeed] = useState(0);
  const current = disciplines.find((d) => d.id === shape) ?? disciplines[0];

  useEffect(() => listen("set-shape", setShape), []);

  return (
    <section className="hero" id="top" data-scroll="hero">
      <Stickers />
      <div className="hero-stage">
        <Bloom shape={shape} seed={seed} />
      </div>

      <div className="hero-copy">
        <Name first={profile.firstName} last={profile.lastName} />
        <p className="hero-role">{profile.role}</p>
        <p className="hero-intro">{profile.intro}</p>
        <div className="actions">
          <a className="button button-solid" href="#work">
            See my work
          </a>
          <CopyEmail />
        </div>
      </div>

      <div className="shapes">
        <div className="shapes-switch" role="group" aria-label="Reshape the sculpture by discipline">
          {disciplines.map((d) => (
            <button
              key={d.id}
              type="button"
              aria-pressed={shape === d.id}
              onClick={() => setShape(d.id)}
            >
              {d.name}
            </button>
          ))}
          <button
            type="button"
            className="remix"
            aria-label="Remix the sculpture"
            title="Remix the sculpture"
            onClick={() => {
              setSeed((s) => s + 1);
              blip(440, 554, 740);
            }}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="4" y="4" width="16" height="16" rx="4.5" />
              <path d="M9 9h.01M15 9h.01M12 12h.01M9 15h.01M15 15h.01" />
            </svg>
          </button>
        </div>
        <p aria-live="polite">{current.blurb}</p>
        <p className="gesture">Bend it, spin it, tap it, or roll the dice for a new one.</p>
      </div>
    </section>
  );
}
