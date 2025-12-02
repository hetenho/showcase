import type { ShowcaseAdapter, ComponentEntry } from "./types";

export const solidAdapter: ShowcaseAdapter = {
  name: "solid",
  canRender: (entry: ComponentEntry) => entry.framework === "solid",
  mount: ({ host, entry, props, onError }) => {
    const container = document.createElement("div");
    host.appendChild(container);
    let dispose: (() => void) | null = null;

    void entry
      .import()
      .then(async (mod) => {
        try {
          const Comp = (mod as any).default ?? (Object.values(mod as any)[0] as any);
          // Attempt Solid renderer first if available
          try {
            const solidMod: any = await import(/* @vite-ignore */ `${'solid-js/web'}`);
            const { render } = solidMod;
            dispose = render(() => (Comp as any)(props as any), container);
            return;
          } catch (_miss) {
            // Fallback: support simple factory returning a Node/HTMLElement without Solid runtime
            if (typeof Comp === "function") {
              const node = (Comp as any)(props);
              if (node instanceof Node) {
                container.appendChild(node);
                dispose = () => {
                  try {
                    if (node.parentNode) {
                      node.parentNode.removeChild(node);
                    }
                  } catch {}
                };
                return;
              }
            }
            throw new Error("solid adapter: missing solid-js/web and no DOM-returning factory provided");
          }
        } catch (e) {
          onError?.(e);
        }
      })
      .catch((e) => onError?.(e));

    return () => {
      try {
        dispose?.();
        container.remove();
      } catch (_e) {}
    };
  },
};


