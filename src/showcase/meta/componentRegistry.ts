import type { ComponentEntry, FrameworkName } from "../adapters/types";
import { loadShowcaseConfig } from "../config/loadConfig";

export type ComponentRegistry = {
  list: () => Promise<ComponentEntry[]>;
  byId: (id: string) => Promise<ComponentEntry | null>;
  byRoute: (framework: FrameworkName, slugParts: string[]) => Promise<ComponentEntry | null>;
};

function frameworkFromFile(extension: string): FrameworkName {
  // Vue files are unambiguous
  if (extension === ".vue") return "vue";
  
  // TypeScript/JavaScript files - default to React, but could be Solid
  // For now, default to React. Could be enhanced with content detection later
  if (extension === ".tsx" || extension === ".jsx") {
    // Could check for solid-js imports, but for now default to React
    return "react";
  }
  
  // .ts and .js files - default to React
  if (extension === ".ts" || extension === ".js") {
    return "react";
  }
  
  // Default fallback
  return "react";
}

export function createRegistry(): ComponentRegistry {
  // We'll build the glob pattern dynamically based on config
  // For now, create a registry that will load config and build globs
  let cachedMods: Record<string, () => Promise<unknown>> | null = null;
  let cachedConfig: { componentsDir: string } | null = null;

  async function buildGlob() {
    if (cachedMods && cachedConfig) {
      const currentConfig = await loadShowcaseConfig();
      if (currentConfig.componentsDir === cachedConfig.componentsDir) {
        return cachedMods;
      }
    }
    
    const cfg = await loadShowcaseConfig();
    const baseDir = cfg.componentsDir.replace(/^\/*/, "/");
    
    // Use a static glob pattern that covers all possible component files
    // Vite requires static string literals, so we use a broad pattern and filter
    const allMods = import.meta.glob("/src/**/*.{tsx,ts,jsx,js}");
    
    // Filter to only include files within the configured componentsDir
    // Exclude meta files (.meta.ts, .meta.js) and only include actual component files (.tsx, .jsx, .vue)
    const filtered: Record<string, () => Promise<unknown>> = {};
    for (const [path, importFn] of Object.entries(allMods)) {
      if (path.startsWith(baseDir)) {
        // Exclude meta files
        if (path.includes('.meta.') || path.endsWith('.meta.ts') || path.endsWith('.meta.js')) {
          continue;
        }
        // Only include component files (.tsx, .jsx, .vue)
        // Note: .vue files are handled separately, but we include them here for completeness
        if (path.endsWith('.tsx') || path.endsWith('.jsx') || path.endsWith('.vue')) {
          filtered[path] = importFn as () => Promise<unknown>;
        }
      }
    }
    
    cachedMods = filtered;
    cachedConfig = { componentsDir: cfg.componentsDir };
    
    return filtered;
  }

  async function list(): Promise<ComponentEntry[]> {
    const cfg = await loadShowcaseConfig();
    const baseDir = cfg.componentsDir.replace(/^\/*/, "/");
    const allMods = await buildGlob();
    
    return Object.keys(allMods).map((path) => {
      // Extract file extension
      const extension = path.match(/\.(tsx|ts|jsx|js|vue)$/i)?.[0] || "";
      const fw = frameworkFromFile(extension);
      
      // Get relative path from componentsDir
      const rel = path.replace(baseDir, "").replace(/^\//, "");
      
      // Create ID: framework + relative path
      const id = `${fw}/${rel}`;
      
      return { id, framework: fw, import: allMods[path], path };
    });
  }

  async function byId(id: string): Promise<ComponentEntry | null> {
    const entries = await list();
    return entries.find((e) => e.id === id) ?? null;
  }

  function makeSlug(path: string, componentsDir: string): string[] {
    // Extract path relative to componentsDir
    const baseDir = componentsDir.replace(/^\/*/, "/");
    const rel = path.replace(baseDir, "").replace(/^\//, "");
    
    // Remove extension
    const withoutExt = rel.replace(/\.(tsx|ts|jsx|js|vue)$/i, "");
    
    // Split by / and lowercase
    return withoutExt.split("/").map((p) => p.toLowerCase()).filter(Boolean);
  }

  async function byRoute(framework: FrameworkName, slugParts: string[]): Promise<ComponentEntry | null> {
    const entries = await list();
    const cfg = await loadShowcaseConfig();
    const target = slugParts.map((s) => s.toLowerCase()).join("/");
    
    return (
      entries.find((e) => {
        const eSlug = makeSlug(e.path, cfg.componentsDir).join("/");
        return e.framework === framework && eSlug === target;
      }) ?? null
    );
  }

  return { list, byId, byRoute };
}


