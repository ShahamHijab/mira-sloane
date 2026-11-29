import { profile } from "@/data/profile";
import BriefButton from "./BriefButton";
import CopyEmail from "./CopyEmail";

export default function Contact() {
  return (
    <section
      className="contact"
      id="contact"
      aria-labelledby="contact-title"
      data-scroll="enter"
      data-from="0.95"
      data-to="0.08"
    >
      <div className="rings" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <h2 id="contact-title">Let’s build what doesn’t exist yet.</h2>
      <p>Tell me what you are making and where it is stuck. I reply within two working days.</p>
      <div className="actions">
        <BriefButton />
        <CopyEmail />
      </div>
      <ul className="links">
        {profile.links.map((l) => (
          <li key={l.label}>
            <a href={l.href} target="_blank" rel="noopener noreferrer">
              {l.label}
            </a>
          </li>
        ))}
      </ul>
      <footer>
        <p>{profile.demoNote}</p>
      </footer>
    </section>
  );
}
