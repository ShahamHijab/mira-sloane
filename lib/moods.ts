/** Colour moods. The actual colours are defined in app/globals.css. */
export const moods = [
  { id: "ultraviolet", name: "Ultraviolet", swatch: ["#5530ee", "#ff70c2", "#55ecdf"] },
  { id: "peach", name: "Peach soda", swatch: ["#c2410c", "#ff6f91", "#ffd166"] },
  { id: "lagoon", name: "Lagoon", swatch: ["#08708c", "#4fd8ff", "#6ef2c0"] },
  { id: "berry", name: "Berry jam", swatch: ["#a3168a", "#ff77e1", "#b49bff"] },
] as const;

export type MoodId = (typeof moods)[number]["id"];

export function setMood(id: MoodId) {
  document.documentElement.setAttribute("data-mood", id);
  try {
    localStorage.setItem("mood", id);
  } catch {
    /* The mood still applies for this visit. */
  }
}
