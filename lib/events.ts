import type { ProjectId, QuestId, ShapeId } from "@/data/profile";

/** Tiny typed message bus so separate sections can talk to each other. */
export type AppEvents = {
  "select-project": ProjectId;
  "set-shape": ShapeId;
  "open-terminal": null;
  "open-brief": null;
  "open-game": null;
  "open-quests": null;
  quest: QuestId;
};

export function emit<K extends keyof AppEvents>(name: K, detail: AppEvents[K]) {
  window.dispatchEvent(new CustomEvent(name, { detail }));
}

export function listen<K extends keyof AppEvents>(name: K, handler: (detail: AppEvents[K]) => void) {
  const wrapped = (e: Event) => handler((e as CustomEvent<AppEvents[K]>).detail);
  window.addEventListener(name, wrapped);
  return () => window.removeEventListener(name, wrapped);
}

export function showProject(id: ProjectId) {
  emit("select-project", id);
  document.getElementById("work")?.scrollIntoView();
}
