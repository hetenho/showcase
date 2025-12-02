import type { ShowcaseAdapter, ComponentEntry } from "./types";

export const vueAdapter: ShowcaseAdapter = {
  name: "vue",
  canRender: (entry: ComponentEntry) => entry.framework === "vue",
  mount: ({ host, entry, props, onError }) => {
    const container = document.createElement("div");
    host.appendChild(container);

    let app: any | null = null;
    void entry
      .import()
      .then(async (mod) => {
        try {
          // Use template literal to avoid Vite static analysis
          const vueMod: any = await import(/* @vite-ignore */ `${'vue'}`);
          const { createApp, h } = vueMod;
          let Comp = (mod as any).default ?? (Object.values(mod as any)[0] as any);
          // Handle async factory functions (for components that dynamically import vue)
          // Check if Comp is a Promise or async function
          if (Comp && typeof Comp === 'function') {
            try {
              // Check if calling it returns a Promise
              const testResult = Comp();
              if (testResult && typeof testResult.then === 'function') {
                Comp = await testResult;
              }
            } catch {
              // If calling it throws or it's not async, use original Comp
            }
          } else if (Comp && typeof Comp.then === 'function') {
            // Comp itself might be a Promise
            Comp = await Comp;
          }
          app = createApp({ render: () => h(Comp, props) });
          // Mount into a shadow host using vue's mount with custom renderer if needed
          app.mount(container);
        } catch (e) {
          const err = e instanceof Error ? e.message : String(e);
          if (err.includes('Failed to resolve') || err.includes('Cannot find module')) {
            onError?.(new Error('Vue is not installed. Run: npm i vue'));
          } else {
            onError?.(e);
          }
        }
      })
      .catch((e) => onError?.(e));

    return () => {
      try {
        app?.unmount?.();
        container.remove();
      } catch (_e) {}
    };
  },
};


