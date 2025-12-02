import { createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import type { ShowcaseAdapter, ComponentEntry } from "./types";

type ReactModule = { default?: unknown } & Record<string, unknown>;

export const reactAdapter: ShowcaseAdapter = {
  name: "react",
  canRender: (entry: ComponentEntry) => entry.framework === "react",
  mount: ({ host, entry, props, onError }) => {
    const container = document.createElement("div");
    // Ensure container styles isolate scroll/background by default
    container.style.all = "initial";
    container.style.display = "contents";
    host.appendChild(container);

    let root: Root | null = null;

    void entry
      .import()
      .then((mod) => {
        const m = mod as ReactModule;
        const Comp = (m.default ?? Object.values(m)[0]) as any;
        root = createRoot(container);
        root.render(createElement(Comp, props));
      })
      .catch((e) => onError?.(e));

    return () => {
      // Defer unmount to avoid "synchronously unmount a root while React was already rendering" error
      queueMicrotask(() => {
        try {
          root?.unmount();
          container.remove();
        } catch (_e) {
          // ignore
        }
      });
    };
  },
};


