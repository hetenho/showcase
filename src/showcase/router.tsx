import { createRootRoute, createRoute, createRouter, RouterProvider, Outlet, Link, useParams, useLocation } from '@tanstack/react-router'
import { useEffect, useMemo, useState, useRef } from 'react'
import { createRegistry } from './meta/componentRegistry'
import type { ComponentEntry, FrameworkName } from './adapters/types'
import { ComponentCanvas } from './canvas/ComponentCanvas'
import { extractProps } from './meta/extractProps'
import { PropsPanel } from './ui/PropsPanel'
import { loadShowcaseConfig } from './config/loadConfig'

function useRegistryEntries() {
  const [entries, setEntries] = useState<ComponentEntry[]>([])
  useEffect(() => {
    const registry = createRegistry()
    void registry.list().then(setEntries)
  }, [])
  return entries
}

type TreeNode = {
  name: string;
  path: string[];
  children: TreeNode[];
  component?: ComponentEntry;
}

function buildTree(entries: ComponentEntry[], componentsDir: string): TreeNode[] {
  const root: TreeNode = { name: '', path: [], children: [] };
  const baseDir = componentsDir.replace(/^\/*/, "/");
  
  for (const entry of entries) {
    // Get relative path from componentsDir
    const rel = entry.path.replace(baseDir, "").replace(/^\//, "");
    // Remove extension
    const withoutExt = rel.replace(/\.(tsx|ts|jsx|js|vue)$/i, "");
    // Split into parts
    const parts = withoutExt.split("/").filter(Boolean);
    
    if (parts.length === 0) continue;
    
    let current = root;
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      const isLast = i === parts.length - 1;
      
      let child = current.children.find(c => c.name === part);
      if (!child) {
        child = {
          name: part,
          path: parts.slice(0, i + 1),
          children: [],
        };
        current.children.push(child);
      }
      
      if (isLast) {
        child.component = entry;
      }
      
      current = child;
    }
  }
  
  return root.children;
}

function toSlugParts(entry: ComponentEntry, componentsDir: string): string[] {
  const baseDir = componentsDir.replace(/^\/*/, "/");
  const rel = entry.path.replace(baseDir, "").replace(/^\//, "");
  const withoutExt = rel.replace(/\.(tsx|ts|jsx|js|vue)$/i, "");
  return withoutExt.split("/").map(s => s.toLowerCase()).filter(Boolean);
}

function TreeItem({ node, componentsDir, level = 0 }: { node: TreeNode; componentsDir: string; level?: number }) {
  const [expanded, setExpanded] = useState(true);
  const hasChildren = node.children.length > 0;
  const isComponent = !!node.component;
  
  if (isComponent && !hasChildren) {
    // Leaf component node
    const parts = node.component ? toSlugParts(node.component, componentsDir) : node.path.map(p => p.toLowerCase());
    
    // Ensure we have valid parts
    if (!parts || parts.length === 0) {
      return null;
    }
    
    // Construct the full path - TanStack Router will match it to the $...slug route
    const slugString = parts.join('/');
    const href = `/${slugString}`;
    
    return (
      <li>
        <Link
          to={href}
          style={{
            display: 'block',
            paddingLeft: `${level * 16 + 8}px`,
            borderRadius: 6,
            padding: '6px 8px',
            textDecoration: 'none',
            color: 'inherit',
          }}
        >
          <span>{node.name}</span>
        </Link>
      </li>
    );
  }
  
  if (hasChildren) {
    // Folder node
    return (
      <li>
        <div>
          <button
            onClick={() => setExpanded(!expanded)}
            style={{
              display: 'flex',
              alignItems: 'center',
              width: '100%',
              paddingLeft: `${level * 16 + 8}px`,
              padding: '6px 8px',
              border: 0,
              background: 'transparent',
              cursor: 'pointer',
              textAlign: 'left',
              fontSize: 'inherit',
            }}
          >
            <span style={{ marginRight: 4 }}>{expanded ? '▼' : '▶'}</span>
            <span style={{ fontWeight: isComponent ? 'normal' : 500 }}>{node.name}</span>
          </button>
          {expanded && (
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {node.children.map((child) => (
                <TreeItem key={child.path.join('/')} node={child} componentsDir={componentsDir} level={level + 1} />
              ))}
            </ul>
          )}
        </div>
      </li>
    );
  }
  
  return null;
}

function Sidebar() {
  const entries = useRegistryEntries()
  const [config, setConfig] = useState<{ componentsDir: string } | null>(null);
  
  useEffect(() => {
    void loadShowcaseConfig().then(setConfig);
  }, []);
  
  const tree = useMemo(() => {
    if (!config) return [];
    return buildTree(entries, config.componentsDir);
  }, [entries, config]);

  return (
    <nav style={{ borderRight: '1px solid #e5e7eb', padding: 12, overflow: 'auto' }}>
      <h3 style={{ margin: '4px 0 12px', fontSize: 14, fontWeight: 600 }}>Components</h3>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {tree.map((node) => (
          <TreeItem key={node.path.join('/')} node={node} componentsDir={config?.componentsDir || 'components'} />
        ))}
      </ul>
    </nav>
  )
}

function Layout() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr 300px', height: '100vh', overflow: 'hidden' }}>
      <Sidebar />
      <Outlet />
    </div>
  )
}

function CanvasRoute() {
  const params = useParams({ from: '/$...slug' })
  const location = useLocation()
  const [entry, setEntry] = useState<ComponentEntry | null>(null)
  const [schema, setSchema] = useState<any>(null)
  const [values, setValues] = useState<Record<string, unknown>>({})
  
  // Use location.pathname as the key - it always changes on route navigation
  const routeKey = location.pathname
  
  useEffect(() => {
    // Reset state immediately on route change
    setEntry(null)
    setSchema(null)
    setValues({})
    
    const registry = createRegistry()
    // TanStack Router uses '...slug' as the key for splat params
    const slugRaw = (params as any)['...slug'] || params.slug
    const slug = Array.isArray(slugRaw) ? slugRaw : typeof slugRaw === 'string' ? slugRaw.split('/').filter(Boolean) : []
    
    if (slug.length === 0) {
      return;
    }
    
    // Try to find the component by slug across all frameworks
    // Since we don't have framework in URL, we need to search all entries
    void registry.list().then(async (entries) => {
      const cfg = await loadShowcaseConfig();
      const target = slug.map((s) => s.toLowerCase()).join("/");
      
      // Find entry matching the slug (framework will be determined from the entry)
      const found = entries.find((e) => {
        const baseDir = cfg.componentsDir.replace(/^\/*/, "/");
        const rel = e.path.replace(baseDir, "").replace(/^\//, "");
        const withoutExt = rel.replace(/\.(tsx|ts|jsx|js|vue)$/i, "");
        const eSlug = withoutExt.split("/").map((p) => p.toLowerCase()).filter(Boolean).join("/");
        return eSlug === target;
      });
      
      if (found) {
        setEntry(found);
        const s = await extractProps(found);
        setSchema(s);
        if (s) {
          const init: Record<string, unknown> = {};
          for (const f of s.fields) {
            if (f.default !== undefined) init[f.name] = f.default;
          }
          setValues(init);
        } else {
          setValues({});
        }
      } else {
        setSchema(null);
        setValues({});
      }
    });
  }, [routeKey, location.pathname])
  return (
    <>
      <main style={{ position: 'relative', background: '#fafafa' }}>
        <div style={{ position: 'absolute', inset: 12, border: '1px solid #e5e7eb', borderRadius: 8, background: 'white' }}>
          <ComponentCanvas key={routeKey} entry={entry} propsData={values} />
        </div>
      </main>
      <PropsPanel schema={schema} values={values} onChange={setValues} />
    </>
  )
}

// Create routes at module level (required for TanStack Router to work properly)
const rootRoute = createRootRoute({ component: Layout })
const indexRoute = createRoute({ getParentRoute: () => rootRoute, path: '/', component: () => <div style={{ padding: 12, opacity: 0.7 }}>Select a component</div> })
const compRoute = createRoute({ getParentRoute: () => rootRoute, path: '/$...slug', component: CanvasRoute })
const routeTree = rootRoute.addChildren([indexRoute, compRoute])

export function ShowcaseRouterProvider() {
  // Create router once using useRef to avoid Fast Refresh issues with router export
  const routerRef = useRef<ReturnType<typeof createRouter> | null>(null)
  
  if (!routerRef.current) {
    routerRef.current = createRouter({ routeTree })
  }
  
  return <RouterProvider router={routerRef.current} />
}


