"use client";

import { useState } from "react";
import type { Project } from "@/data/profile";

const steps = ["Problem", "Approach", "Result"] as const;

export default function CaseStudy({ project }: { project: Project }) {
  const [step, setStep] = useState(0);
  const { study } = project;
  const largest = Math.max(study.before.value, study.after.value);

  return (
    <div className="study">
      <div className="steps" role="group" aria-label="Case study steps">
        {steps.map((s, i) => (
          <button key={s} type="button" aria-pressed={i === step} data-done={i < step} onClick={() => setStep(i)}>
            {s}
          </button>
        ))}
      </div>

      <div className="study-panel" key={step} aria-live="polite">
        {step === 0 && <p className="study-lead">{study.problem}</p>}
        {step === 1 && (
          <ol className="approach">
            {study.approach.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ol>
        )}
        {step === 2 && (
          <>
            <p className="study-lead">{project.result}.</p>
            <figure className="compare">
              <figcaption>{study.metric}</figcaption>
              {[study.before, study.after].map((m, i) => (
                <div key={i}>
                  <span>{i === 0 ? "Before" : "After"}</span>
                  <i style={{ width: `${Math.max(3, (m.value / largest) * 100)}%` }} />
                  <b>{m.label}</b>
                </div>
              ))}
            </figure>
          </>
        )}
      </div>

      <div className="modal-actions">
        <button type="button" className="button button-ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>
          Back
        </button>
        {step < steps.length - 1 && (
          <button type="button" className="button button-solid" onClick={() => setStep(step + 1)}>
            Next: {steps[step + 1].toLowerCase()}
          </button>
        )}
      </div>
    </div>
  );
}
