"use client";

import { useState, type CSSProperties } from "react";
import { layers, projects } from "@/data/profile";
import { showProject } from "@/lib/events";
import Bubbles from "./Bubbles";

export default function Stack() {
  const [active, setActive] = useState(0);
  const layer = layers[active];

  return (
    <section className="section" id="stack" aria-labelledby="stack-title">
      <header className="section-head">
        <h2 id="stack-title" data-scroll="enter">The full stack, layer by layer</h2>
        <p>Pick a layer and its tools drop in. Go on, throw them around.</p>
      </header>

      <div className="stack" data-scroll="enter" data-from="0.9" data-to="0.3">
        {/* Decorative 3D view. The buttons beside it carry the same control. */}
        <div className="iso" aria-hidden="true">
          {layers.map((l, i) => (
            <div
              key={l.id}
              className="plate"
              data-active={i === active}
              style={{ "--i": i, zIndex: layers.length - i } as CSSProperties}
              onClick={() => setActive(i)}
            >
              <span />
            </div>
          ))}
        </div>

        <div className="stack-side">
          <div className="layer-list" role="group" aria-label="Layers">
            {layers.map((l, i) => (
              <button
                key={l.id}
                type="button"
                style={{ "--i": i } as CSSProperties}
                aria-pressed={i === active}
                onClick={() => setActive(i)}
              >
                {l.name}
              </button>
            ))}
          </div>

          <div className="layer-detail" aria-live="polite">
            <p>{layer.summary}</p>
            <Bubbles key={layer.id} tools={layer.tools} />
            <div className="used">
              <span>Used in</span>
              {layer.usedIn.map((id) => (
                <button key={id} type="button" onClick={() => showProject(id)}>
                  {projects.find((p) => p.id === id)?.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
