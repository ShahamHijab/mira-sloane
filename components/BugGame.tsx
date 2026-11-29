"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { confetti } from "@/lib/confetti";
import { emit, listen } from "@/lib/events";
import { blip } from "@/lib/sound";
import Modal from "./Modal";

const SECONDS = 20;
const TARGET = 8;

type Bug = { id: number; x: number; y: number; turn: number; feature: boolean };
type Splat = { id: number; x: number; y: number; text: string };

const random = (min: number, max: number) => min + Math.random() * (max - min);

function BugArt({ feature }: { feature: boolean }) {
  return (
    <svg viewBox="0 0 48 56" aria-hidden="true">
      <path
        className="legs"
        d="M14 24L4 18M13 33H2M15 42L6 50M34 24l10-6M35 33h11M33 42l9 8M19 10L13 2M29 10l6-8"
      />
      <ellipse className="shell" cx="24" cy="34" rx="13" ry="18" />
      <circle className="head" cx="24" cy="14" r="8" />
      {feature ? (
        <path className="mark" d="M24 25l3 6 6 1-4.5 4 1.5 7-6-3.5-6 3.5 1.5-7-4.5-4 6-1z" />
      ) : (
        <path className="mark" d="M24 17v34M18 28h.1M30 28h.1M18 41h.1M30 41h.1" />
      )}
    </svg>
  );
}

export default function BugGame() {
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<"ready" | "playing" | "over">("ready");
  const [time, setTime] = useState(SECONDS);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [bugs, setBugs] = useState<Bug[]>([]);
  const [splats, setSplats] = useState<Splat[]>([]);
  const nextId = useRef(1);

  const spawn = useCallback((): Bug => {
    const x = random(10, 90);
    const y = random(14, 86);
    return { id: nextId.current++, x, y, turn: random(0, 360), feature: Math.random() < 0.15 };
  }, []);

  useEffect(
    () =>
      listen("open-game", () => {
        setPhase("ready");
        setOpen(true);
        try {
          setBest(Number(localStorage.getItem("bug-best")) || 0);
        } catch {
          /* No saved score. */
        }
      }),
    [],
  );

  const start = () => {
    setScore(0);
    setTime(SECONDS);
    setSplats([]);
    setBugs(Array.from({ length: 5 }, spawn));
    setPhase("playing");
  };

  // Clock.
  useEffect(() => {
    if (!open || phase !== "playing") return;
    const ends = Date.now() + SECONDS * 1000;
    const timer = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((ends - Date.now()) / 1000));
      setTime(left);
      if (left === 0) setPhase("over");
    }, 200);
    return () => window.clearInterval(timer);
  }, [open, phase]);

  // Bugs scuttle to a new spot every so often. Slower if motion is reduced.
  useEffect(() => {
    if (!open || phase !== "playing") return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setInterval(
      () =>
        setBugs((all) =>
          all.map((bug) => {
            if (Math.random() < 0.35) return bug;
            const x = Math.max(10, Math.min(90, bug.x + random(-26, 26)));
            const y = Math.max(14, Math.min(86, bug.y + random(-26, 26)));
            const turn = (Math.atan2(y - bug.y, x - bug.x) * 180) / Math.PI + 90;
            return { ...bug, x, y, turn };
          }),
        ),
      calm ? 2200 : 750,
    );
    return () => window.clearInterval(timer);
  }, [open, phase]);

  useEffect(() => {
    if (phase !== "over") return;
    setBugs([]);
    if (score > best) {
      setBest(score);
      try {
        localStorage.setItem("bug-best", String(score));
      } catch {
        /* Score is not kept. */
      }
    }
    if (score >= TARGET) {
      emit("quest", "bugs");
      confetti(window.innerWidth / 2, window.innerHeight / 2, 60);
    }
    // Runs once when the round ends.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const squash = (bug: Bug, button: HTMLElement) => {
    const change = bug.feature ? -2 : 1;
    setScore((s) => Math.max(0, s + change));
    blip(...(bug.feature ? [220, 165] : [600 + Math.random() * 300]));
    const splat = { id: bug.id, x: bug.x, y: bug.y, text: bug.feature ? "That was a feature! -2" : "+1" };
    setSplats((all) => [...all.slice(-5), splat]);
    if (!bug.feature) {
      const box = button.getBoundingClientRect();
      confetti(box.left + box.width / 2, box.top + box.height / 2, 8);
    }
    setBugs((all) => all.map((b) => (b.id === bug.id ? spawn() : b)));
  };

  const rank = score >= 18 ? "Staff exterminator" : score >= TARGET ? "Senior debugger" : "Promising intern";

  return (
    <Modal open={open} onClose={() => setOpen(false)} title="Bug squash">
      <div className="game-bar">
        <span>
          Squashed <b>{score}</b>
        </span>
        <span>
          Time <b>{time}s</b>
        </span>
        <span>
          Best <b>{best}</b>
        </span>
      </div>

      <div className="arena">
        {phase === "playing" &&
          bugs.map((bug) => (
            <button
              key={bug.id}
              type="button"
              className="bug"
              data-feature={bug.feature}
              style={{ left: `${bug.x}%`, top: `${bug.y}%` }}
              aria-label={bug.feature ? "Golden feature, leave it alone" : "Bug, squash it"}
              onPointerDown={(e) => squash(bug, e.currentTarget)}
              onClick={(e) => {
                // Keyboard activation only; pointers are handled on press.
                if (e.detail === 0) squash(bug, e.currentTarget);
              }}
            >
              <span style={{ transform: `rotate(${bug.turn}deg)` }}>
                <BugArt feature={bug.feature} />
              </span>
            </button>
          ))}
        {phase === "playing" &&
          splats.map((s) => (
            <span key={s.id} className="splat" style={{ left: `${s.x}%`, top: `${s.y}%` }}>
              {s.text}
            </span>
          ))}

        {phase !== "playing" && (
          <div className="arena-card" role="status">
            {phase === "ready" ? (
              <>
                <h3>Production is crawling</h3>
                <p>
                  Squash {TARGET} bugs in {SECONDS} seconds. Leave the golden ones: those are features.
                </p>
              </>
            ) : (
              <>
                <h3>{rank}</h3>
                <p>
                  You squashed {score}. {score >= TARGET ? "Release approved." : `Reach ${TARGET} to ship.`}
                </p>
              </>
            )}
            <button type="button" className="button button-solid" onClick={start}>
              {phase === "ready" ? "Start squashing" : "Play again"}
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}
