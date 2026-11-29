export type Theme = "light" | "dark";

/** Runs before first paint so the page never flashes the wrong theme. */
export const themeScript = `(function(){var t;try{t=localStorage.getItem('theme')}catch(e){}if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.setAttribute('data-theme',t);var m;try{m=localStorage.getItem('mood')}catch(e){}if(m)document.documentElement.setAttribute('data-mood',m)})()`;

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => { ready: Promise<void> };
};

/** Flips the theme with a circular reveal that grows from the given point. */
export function toggleTheme(x = window.innerWidth - 48, y = 48) {
  const root = document.documentElement;
  const next: Theme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";

  const apply = () => {
    root.setAttribute("data-theme", next);
    try {
      localStorage.setItem("theme", next);
    } catch {
      /* Private browsing can block storage. The toggle still works. */
    }
  };

  const doc = document as ViewTransitionDocument;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!doc.startViewTransition || reduced) {
    apply();
    return;
  }

  const radius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y),
  );

  doc
    .startViewTransition(apply)
    .ready.then(() => {
      root.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${radius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 700,
          easing: "cubic-bezier(.7,0,.2,1)",
          pseudoElement: "::view-transition-new(root)",
        },
      );
    })
    .catch(() => {
      /* The browser skipped the animation. The theme has already changed. */
    });
}
