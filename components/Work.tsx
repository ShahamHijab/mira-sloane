"use client";

import { useEffect, useRef, useState, type ComponentType, type CSSProperties, type KeyboardEvent } from "react";
import { projects, type ProjectId } from "@/data/profile";
import { emit, listen } from "@/lib/events";
import CaseStudy from "./CaseStudy";
import Modal from "./Modal";
import Captions from "./demos/Captions";
import Collab from "./demos/Collab";
import Pipeline from "./demos/Pipeline";
import Theming from "./demos/Theming";

const demos: Record<ProjectId, ComponentType> = {
  lumen: Collab,
  tidepool: Pipeline,
  murmur: Captions,
  prism: Theming,
};

export default function Work() {
  const [selected, setSelected] = useState<ProjectId>("lumen");
  const [reading, setReading] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const project = projects.find((p) => p.id === selected) ?? projects[0];
  const Demo = demos[project.id];

  // Other parts of the page can ask for a specific project.
  useEffect(() => listen("select-project", setSelected), []);

  const onKeyDown = (e: KeyboardEvent, i: number) => {
    const last = projects.length - 1;
    let next: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = i === last ? 0 : i + 1;
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = i === 0 ? last : i - 1;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = last;
    if (next === null) return;
    e.preventDefault();
    setSelected(projects[next].id);
    tabs.current[next]?.focus();
  };

  return (
    <section className="section" id="work" aria-labelledby="work-title">
      <header className="section-head">
        <h2 id="work-title" data-scroll="enter">Selected work</h2>
        <p>Each preview is live. Pick a project and play with it.</p>
      </header>

      <div className="tabs" role="tablist" aria-label="Projects" data-scroll="enter" data-to="0.6">
        {projects.map((p, i) => (
          <button
            key={p.id}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            style={{ "--i": i } as CSSProperties}
            id={`tab-${p.id}`}
            aria-selected={p.id === selected}
            aria-controls="project-panel"
            tabIndex={p.id === selected ? 0 : -1}
            onClick={() => setSelected(p.id)}
            onKeyDown={(e) => onKeyDown(e, i)}
          >
            <strong>{p.name}</strong>
            <span>{p.kind}</span>
          </button>
        ))}
      </div>

      <div
        className="project"
        data-scroll="enter"
        data-to="0.48"
        role="tabpanel"
        id="project-panel"
        aria-labelledby={`tab-${project.id}`}
      >
        <figure className="viewport">
          <div className="viewport-screen" key={project.id}>
            <Demo />
          </div>
          <figcaption>{project.hint}</figcaption>
        </figure>

        <div className="project-info">
          <h3>{project.name}</h3>
          <p>{project.summary}</p>
          <dl>
            <div>
              <dt>My part</dt>
              <dd>{project.role}</dd>
            </div>
            <div>
              <dt>Outcome</dt>
              <dd>{project.result}</dd>
            </div>
          </dl>
          <ul className="chips" aria-label="Built with">
            {project.tools.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <button
            type="button"
            className="button button-solid study-open"
            aria-haspopup="dialog"
            onClick={() => {
              setReading(true);
              emit("quest", "case");
            }}
          >
            Read the {project.name} case study
          </button>
        </div>
      </div>

      <Modal open={reading} onClose={() => setReading(false)} title={`${project.name} case study`}>
        <CaseStudy project={project} />
      </Modal>
    </section>
  );
}
