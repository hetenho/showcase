import type { ShowcaseAdapter, ComponentEntry } from "./types";

export const litAdapter: ShowcaseAdapter = {
  name: "lit",
  canRender: (entry: ComponentEntry) => entry.framework === "lit",
  mount: ({ host, entry, props, onError }) => {
    const container = document.createElement("div");
    host.appendChild(container);
    let instance: any | null = null;

    void entry
      .import()
      .then(async (mod) => {
        try {
          const Ctor = (mod as any).default ?? (Object.values(mod as any)[0] as any);
          instance = new Ctor();
          Object.assign(instance, props);
          container.appendChild(instance);
        } catch (e) {
          onError?.(e);
        }
      })
      .catch((e) => onError?.(e));

    return () => {
      try {
        instance?.remove?.();
        container.remove();
      } catch (_e) {}
    };
  },
};


