/** A short burst of paper bits from a point on screen. */
export function confetti(x = window.innerWidth / 2, y = window.innerHeight / 3, amount = 28) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  // An open popup sits in the top layer, so the bits have to live inside it.
  const host = document.querySelector("dialog[open]") ?? document.body;
  const colours = ["var(--violet)", "var(--orchid)", "var(--aqua)"];

  for (let i = 0; i < amount; i++) {
    const bit = document.createElement("i");
    bit.className = "confetti";
    bit.setAttribute("aria-hidden", "true");
    bit.style.left = `${x}px`;
    bit.style.top = `${y}px`;
    bit.style.background = colours[i % colours.length];
    if (i % 3 === 0) bit.style.borderRadius = "50%";
    host.appendChild(bit);

    const angle = Math.random() * Math.PI * 2;
    const speed = 50 + Math.random() * 130;
    const dx = Math.cos(angle) * speed;
    const dy = Math.sin(angle) * speed - 60;
    bit
      .animate(
        [
          { transform: "translate(-50%, -50%) rotate(0deg)", opacity: 1 },
          { transform: `translate(${dx}px, ${dy}px) rotate(${angle * 120}deg)`, opacity: 1, offset: 0.55 },
          { transform: `translate(${dx * 1.2}px, ${dy + 190}px) rotate(${angle * 260}deg)`, opacity: 0 },
        ],
        { duration: 900 + Math.random() * 600, easing: "cubic-bezier(.15,.7,.4,1)" },
      )
      .finished.finally(() => bit.remove());
  }
}
