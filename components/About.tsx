import type { CSSProperties } from "react";
import { about, profile } from "@/data/profile";
import LocalTime from "./LocalTime";
import Statement from "./Statement";

export default function About() {
  return (
    <section className="section about" id="about" aria-labelledby="about-title">
      <div>
        <h2 id="about-title" data-scroll="enter">
          Hello, I’m {profile.firstName}.
        </h2>
        <Statement />
        <p className="status">
          <i aria-hidden="true" />
          {profile.availability}
        </p>
        <p className="aside">Press any highlighted phrase to hear more.</p>
      </div>
      <dl className="now" data-scroll="enter" data-to="0.45">
        {about.now.map((item, i) => (
          <div key={item.label} style={{ "--i": i } as CSSProperties}>
            <dt>{item.label}</dt>
            <dd>
              {item.value}
              {item.clock && <LocalTime />}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
