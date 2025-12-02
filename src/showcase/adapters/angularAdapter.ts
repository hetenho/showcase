import type { ShowcaseAdapter, ComponentEntry } from "./types";

// Minimal placeholder; full Angular rendering inside shadow root requires a custom platform bootstrap.
export const angularAdapter: ShowcaseAdapter = {
  name: "angular",
  canRender: (entry: ComponentEntry) => entry.framework === "angular",
  mount: ({ host }) => {
    const note = document.createElement("div");
    note.textContent = "Angular adapter not yet implemented";
    note.style.font = "12px/1.4 system-ui";
    note.style.opacity = "0.7";
    host.appendChild(note);
    return () => note.remove();
  },
};


