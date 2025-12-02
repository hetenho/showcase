import { useEffect, useMemo, useState } from "react";
import { createRegistry } from "../meta/componentRegistry";
import type { ComponentEntry } from "../adapters/types";
import { ComponentCanvas } from "../canvas/ComponentCanvas";

type TreeItem = { id: string; name: string };

function useRegistry() {
  const [entries, setEntries] = useState<ComponentEntry[]>([]);
  useEffect(() => {
    const registry = createRegistry();
    void registry.list().then(setEntries);
  }, []);
  return entries;
}

function buildTree(entries: ComponentEntry[]): Record<string, TreeItem[]> {
  const byFw: Record<string, TreeItem[]> = {};
  for (const e of entries) {
    const rel = e.id.replace(/^([a-z]+)\//, "");
    const name = rel.replace(/^.*\//, "").replace(/\.(tsx|ts|vue|js|jsx)$/i, "");
    (byFw[e.framework] ??= []).push({ id: e.id, name });
  }
  return byFw;
}

export default function ShowcaseApp() {
  const entries = useRegistry();
  const tree = useMemo(() => buildTree(entries), [entries]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = useMemo(() => entries.find((e) => e.id === selectedId) ?? null, [entries, selectedId]);
  const [propsData] = useState<Record<string, unknown>>({});

  // Deep-link: /?auto=<componentId>
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const auto = params.get("auto");
    if (auto) setSelectedId(auto);
  }, []);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "260px 1fr 300px", height: "100vh" }}>
      <nav style={{ borderRight: "1px solid #e5e7eb", padding: 12 }}>
        <h3 style={{ margin: "4px 0 12px", fontSize: 14, fontWeight: 600 }}>Components</h3>
        <div style={{ display: "grid", gap: 8 }}>
          {Object.entries(tree).map(([fw, items]) => (
            <div key={fw}>
              <div style={{ fontSize: 12, textTransform: "uppercase", opacity: 0.7, margin: "8px 0" }}>{fw}</div>
              <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                {items.map((it) => (
                  <li key={it.id}>
                    <button
                      onClick={() => setSelectedId(it.id)}
                      style={{
                        background: selectedId === it.id ? "#eef2ff" : "transparent",
                        border: 0,
                        borderRadius: 6,
                        padding: "6px 8px",
                        width: "100%",
                        textAlign: "left",
                        cursor: "pointer",
                      }}
                    >
                      {it.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </nav>
      <main style={{ position: "relative", background: "#fafafa" }}>
        <div style={{ position: "absolute", inset: 12, border: "1px solid #e5e7eb", borderRadius: 8, background: "white" }}>
          <ComponentCanvas entry={selected} propsData={propsData} />
        </div>
      </main>
      <aside style={{ borderLeft: "1px solid #e5e7eb", padding: 12 }}>
        <h3 style={{ margin: "4px 0 12px", fontSize: 14, fontWeight: 600 }}>Props</h3>
        <div style={{ fontSize: 12, opacity: 0.7 }}>Auto-props panel coming soon</div>
      </aside>
    </div>
  );
}


