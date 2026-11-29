"use client";

import { useState } from "react";
import { journey } from "@/data/profile";
import { emit } from "@/lib/events";
import Modal from "./Modal";

export default function Journey() {
  const [openAt, setOpenAt] = useState<number | null>(null);
  const commit = openAt === null ? null : journey[openAt];

  return (
    <section className="section" id="journey" aria-labelledby="journey-title">
      <header className="section-head">
        <h2 id="journey-title" data-scroll="enter">My commit history</h2>
        <p>The main line is my career, the branch is what grew alongside it. Open a commit to see what changed.</p>
      </header>

      <ol className="graph">
        {journey.map((entry, i) => {
          // A branch forks from main, may run through several rows, then merges back.
          const sideAbove = journey.slice(0, i).some((e) => e.lane === "side");
          const sideBelow = journey.slice(i + 1).some((e) => e.lane === "side");
          const side = entry.lane === "side";
          const merge = side && !sideAbove;
          const fork = side && !sideBelow;
          const passing = sideAbove && (side || sideBelow);

          return (
            <li key={`${entry.when}-${entry.title}`} data-lane={entry.lane} data-scroll="draw">
              <div className="lanes" aria-hidden="true">
                <i className="trunk" data-first={i === 0} data-last={i === journey.length - 1} />
                {merge && (
                  <svg className="curve curve-merge" viewBox="0 0 10 10" preserveAspectRatio="none">
                    <path d="M0 0 C0 6 10 4 10 10" />
                  </svg>
                )}
                {passing && !side && <i className="branch branch-full" />}
                {side && !merge && <i className="branch branch-top" />}
                {side && !fork && <i className="branch branch-bottom" />}
                {fork && (
                  <svg className="curve curve-fork" viewBox="0 0 10 10" preserveAspectRatio="none">
                    <path d="M10 0 C10 6 0 4 0 10" />
                  </svg>
                )}
                <i className="commit" />
              </div>
              <div className="entry">
                <p className="when">{entry.when}</p>
                <h3>
                  <button type="button" aria-haspopup="dialog" onClick={() => {
                      setOpenAt(i);
                      emit("quest", "commit");
                    }}
                  >
                    {entry.title}
                  </button>
                </h3>
                <p className="place">{entry.place}</p>
                <p>{entry.detail}</p>
              </div>
            </li>
          );
        })}
      </ol>

      <Modal
        open={commit !== null}
        onClose={() => setOpenAt(null)}
        title={commit?.title ?? ""}
        variant="commit"
      >
        {commit && openAt !== null && (
          <>
            <p className="commit-meta">
              <code>commit {commit.hash}</code>
              <span>
                {commit.place}, {commit.when}
              </span>
            </p>
            <p>{commit.detail}</p>
            <ul className="diff">
              {commit.added.map((a) => (
                <li key={a} data-sign="+">
                  <span className="sr">Gained: </span>
                  {a}
                </li>
              ))}
              {commit.removed.map((r) => (
                <li key={r} data-sign="-">
                  <span className="sr">Left behind: </span>
                  {r}
                </li>
              ))}
            </ul>
            <div className="modal-actions">
              <button
                type="button"
                className="button button-ghost"
                disabled={openAt === journey.length - 1}
                onClick={() => setOpenAt(openAt + 1)}
              >
                Older commit
              </button>
              <button
                type="button"
                className="button button-ghost"
                disabled={openAt === 0}
                onClick={() => setOpenAt(openAt - 1)}
              >
                Newer commit
              </button>
            </div>
          </>
        )}
      </Modal>
    </section>
  );
}
