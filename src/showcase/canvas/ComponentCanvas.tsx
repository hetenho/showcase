import { useEffect, useRef, useState } from "react";
import { reactAdapter } from "../adapters/reactAdapter";
import type { ComponentEntry, ShowcaseAdapter, FrameworkName } from "../adapters/types";

type Props = {
  entry: ComponentEntry | null;
  propsData: Record<string, unknown>;
};

async function loadAdapter(name: FrameworkName): Promise<ShowcaseAdapter | null> {
  if (name === "react") return reactAdapter;
  if (name === "vue") return (await import("../adapters/vueAdapter"))?.vueAdapter ?? null;
  if (name === "solid") return (await import("../adapters/solidAdapter"))?.solidAdapter ?? null;
  if (name === "angular") return (await import("../adapters/angularAdapter"))?.angularAdapter ?? null;
  if (name === "lit") return (await import("../adapters/litAdapter"))?.litAdapter ?? null;
  return null;
}

export function ComponentCanvas({ entry, propsData }: Props) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const entryIdRef = useRef<string | null>(null);

  const [adapter, setAdapter] = useState<ShowcaseAdapter | null>(null);
  useEffect(() => {
    let cancelled = false;
    if (!entry) {
      setAdapter(null);
      entryIdRef.current = null;
      return;
    }
    entryIdRef.current = entry.id;
    void loadAdapter(entry.framework).then((a) => {
      if (!cancelled && entryIdRef.current === entry.id) {
        setAdapter(a);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [entry]);

  useEffect(() => {
    if (!entry || !adapter || !hostRef.current) {
      // Clean up when entry is cleared
      if (hostRef.current?.shadowRoot) {
        const shadow = hostRef.current.shadowRoot;
        shadow.innerHTML = '';
      }
      return;
    }
    
    // Guard: only proceed if this effect is for the current entry
    const currentEntryId = entry.id;
    const div = hostRef.current;
    setError(null); // Clear previous errors
    
    // Always create a fresh shadow root for each entry to avoid cross-contamination
    let shadow = div.shadowRoot;
    if (shadow) {
      // Clear existing shadow root completely
      shadow.innerHTML = '';
    } else {
      shadow = div.attachShadow({ mode: "open" });
    }

    // Inject minimal reset inside Shadow DOM
    const style = document.createElement("style");
    style.textContent = `
      :host { all: initial; display: block; }
      *, *::before, *::after { box-sizing: border-box; }
    `;
    shadow.appendChild(style);

    let unmountFn: (() => void) | null = null;
    let mounted = true;
    
    try {
      unmountFn = adapter.mount({
        host: shadow,
        entry,
        props: propsData,
        onError: (e) => {
          if (mounted && entryIdRef.current === currentEntryId) {
            setError(String(e));
          }
        },
      });
    } catch (e) {
      console.error('Component mount exception:', e);
      if (mounted && entryIdRef.current === currentEntryId) {
        setError(String(e));
      }
    }

    return () => {
      mounted = false;
      // Defer cleanup to avoid race conditions with React's render cycle
      queueMicrotask(() => {
        try {
          if (unmountFn) unmountFn();
        } catch (_e) {
          // ignore cleanup errors
        }
      });
    };
  }, [entry, adapter, propsData]);

  if (!entry) return <div style={{ padding: 12, opacity: 0.7 }}>Select a component</div>;
  if (!adapter) return <div style={{ padding: 12 }}>No adapter for {entry.framework}</div>;
  if (error) return <div style={{ color: "crimson", padding: 12 }}>Error: {error}</div>;
  return <div ref={hostRef} style={{ width: "100%", height: "100%", padding: 20 }} />;
}


