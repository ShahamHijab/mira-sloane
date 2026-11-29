"use client";

import { useState } from "react";

const regions = [
  { name: "Asia", y: 60 },
  { name: "Europe", y: 150 },
  { name: "Americas", y: 240 },
];

export default function Pipeline() {
  const [down, setDown] = useState<number | null>(null);
  const healthy = regions.length - (down === null ? 0 : 1);

  return (
    <div className="pipeline">
      <svg viewBox="0 0 440 300" role="img" aria-label="Events flowing from an ingest service through three regions to storage">
        {regions.map((r, i) => {
          const off = down === i;
          const paths = [
            `M62 150 C130 150 130 ${r.y} 205 ${r.y}`,
            `M235 ${r.y} C310 ${r.y} 310 150 378 150`,
          ];
          return (
            <g key={r.name} data-off={off} data-busy={down !== null && !off}>
              {paths.map((d) => (
                <g key={d}>
                  <path className="wire" d={d} />
                  {!off && <path className="flow" d={d} />}
                </g>
              ))}
              <circle className="node" cx="220" cy={r.y} r="15" />
              <text x="220" y={r.y + 34}>
                {off ? `${r.name} offline` : r.name}
              </text>
            </g>
          );
        })}
        <circle className="hub" cx="46" cy="150" r="22" />
        <circle className="hub" cx="394" cy="150" r="22" />
        <text x="46" y="192">Ingest</text>
        <text x="394" y="192">Storage</text>
      </svg>

      <div className="pipeline-controls">
        <div role="group" aria-label="Take a region offline">
          {regions.map((r, i) => (
            <button
              key={r.name}
              type="button"
              aria-pressed={down === i}
              onClick={() => setDown(down === i ? null : i)}
            >
              {down === i ? `Restore ${r.name}` : `Stop ${r.name}`}
            </button>
          ))}
        </div>
        <p aria-live="polite">
          {down === null
            ? "All regions healthy, each carrying 33% of events."
            : `${healthy} regions carrying 50% each. No events lost.`}
        </p>
      </div>
    </div>
  );
}
