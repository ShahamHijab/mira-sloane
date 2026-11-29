import { layers } from "@/data/profile";

const tools = layers.map((l) => l.tools);
const rows = [
  [...tools[0], ...tools[1]],
  [...tools[2], ...tools[3]],
];

/** Two bands of tool names that slide past each other as the page scrolls. */
export default function Ribbon() {
  return (
    <div className="ribbon" data-scroll="pass" aria-hidden="true">
      {rows.map((row, i) => (
        <div key={i}>
          {[...row, ...row].map((tool, j) => (
            <span key={j}>{tool}</span>
          ))}
        </div>
      ))}
    </div>
  );
}
