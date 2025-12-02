import type { ComponentEntry, PropsSchema } from "../adapters/types";

export type PropsExtractor = {
  name: string;
  canExtract: (entry: ComponentEntry) => boolean | Promise<boolean>;
  extract: (entry: ComponentEntry) => Promise<PropsSchema | null>;
};

// Strategy 1: Meta file (highest priority)
const metaFileExtractor: PropsExtractor = {
  name: "meta-file",
  canExtract: () => true,
  extract: async (entry: ComponentEntry) => {
    try {
      // Load config to get componentsDir
      const { loadShowcaseConfig } = await import("../config/loadConfig");
      const cfg = await loadShowcaseConfig();
      const baseDir = cfg.componentsDir.replace(/^\/*/, "/");
      
      // Use static glob patterns (Vite requires string literals)
      const metaGlob = import.meta.glob<{ propsSchema?: PropsSchema }>(
        ["/src/**/*.meta.ts", "/src/**/*.meta.tsx"],
        { eager: true }
      );
      
      // Filter to only include files within the configured componentsDir
      const metaPath = entry.path.replace(/\.(tsx|ts|jsx|js|vue)$/i, ".meta.ts");
      const match = (metaGlob as Record<string, any>)[metaPath];
      if (match && match.propsSchema) return match.propsSchema as PropsSchema;
    } catch (_e) {}
    return null;
  },
};

// Strategy 2: Runtime inspection for React components
const reactRuntimeExtractor: PropsExtractor = {
  name: "react-runtime",
  canExtract: (entry) => entry.framework === "react",
  extract: async (entry: ComponentEntry) => {
    try {
      const mod = await entry.import();
      const Comp = (mod as any).default ?? Object.values(mod as any)[0];
      if (!Comp) return null;

      const fields: PropsSchema["fields"] = [];

      // Check for propTypes
      if ((Comp as any).propTypes) {
        const propTypes = (Comp as any).propTypes;
        for (const [name, validator] of Object.entries(propTypes)) {
          const type = inferTypeFromPropType(validator);
          fields.push({ name, type });
        }
      }

      // Check for defaultProps to get defaults
      if ((Comp as any).defaultProps) {
        const defaultProps = (Comp as any).defaultProps;
        for (const [name, value] of Object.entries(defaultProps)) {
          const existing = fields.find((f) => f.name === name);
          if (existing) {
            existing.default = value;
          } else {
            const type = typeof value === "string" ? "text" : typeof value === "number" ? "number" : typeof value === "boolean" ? "boolean" : "text";
            fields.push({ name, type, default: value });
          }
        }
      }

      // Check function signature for default parameters
      if (typeof Comp === "function") {
        const funcStr = Comp.toString();
        const paramMatch = funcStr.match(/\([^)]*\)/);
        if (paramMatch) {
          const params = paramMatch[0].slice(1, -1).split(",");
          for (const param of params) {
            const trimmed = param.trim();
            const [nameWithDefault, defaultValue] = trimmed.split("=");
            const name = nameWithDefault.replace(/[{}:].*/, "").trim();
            if (name && !fields.find((f) => f.name === name)) {
              let type = "text";
              if (defaultValue) {
                const val = defaultValue.trim().replace(/['"]/g, "");
                if (!isNaN(Number(val))) type = "number";
                else if (val === "true" || val === "false") type = "boolean";
              }
              fields.push({
                name,
                type,
                default: defaultValue ? parseDefaultValue(defaultValue.trim()) : undefined,
              });
            }
          }
        }
      }

      return fields.length > 0 ? { fields } : null;
    } catch (_e) {
      return null;
    }
  },
};

// Strategy 3: Framework-specific extractors via adapters
async function extractViaAdapter(entry: ComponentEntry): Promise<PropsSchema | null> {
  try {
    if (entry.framework === "react") {
      const { reactAdapter } = await import("../adapters/reactAdapter");
      if (reactAdapter.getPropsSchema) {
        return await reactAdapter.getPropsSchema(entry);
      }
    }
    // Add other frameworks as needed
  } catch (_e) {}
  return null;
}

// Helper functions
function inferTypeFromPropType(validator: any): string {
  if (!validator) return "text";
  const name = validator?.$$typeof?.toString() || validator?.name || "";
  if (name.includes("bool")) return "boolean";
  if (name.includes("number")) return "number";
  if (name.includes("string")) return "text";
  if (name.includes("oneOf")) return "text"; // enum
  return "text";
}

function parseDefaultValue(str: string): unknown {
  if (str === "true") return true;
  if (str === "false") return false;
  if (!isNaN(Number(str))) return Number(str);
  return str.replace(/['"]/g, "");
}

// Main extraction function - tries all strategies and merges results
export async function extractProps(entry: ComponentEntry): Promise<PropsSchema | null> {
  const strategies: PropsExtractor[] = [metaFileExtractor, reactRuntimeExtractor, ...customExtractors];

  let merged: PropsSchema = { fields: [] };
  const seen = new Set<string>();

  // Try all strategies in order
  for (const strategy of strategies) {
    const canExtract = await strategy.canExtract(entry);
    if (!canExtract) continue;

    const result = await strategy.extract(entry);
    if (!result) continue;

    // Merge fields, with earlier strategies taking precedence
    for (const field of result.fields) {
      if (!seen.has(field.name)) {
        merged.fields.push(field);
        seen.add(field.name);
      }
    }
  }

  // Also try adapter-specific extraction
  const adapterResult = await extractViaAdapter(entry);
  if (adapterResult) {
    for (const field of adapterResult.fields) {
      if (!seen.has(field.name)) {
        merged.fields.push(field);
        seen.add(field.name);
      }
    }
  }

  return merged.fields.length > 0 ? merged : null;
}

// Extensible: Register new extractors
const customExtractors: PropsExtractor[] = [];

export function registerPropsExtractor(extractor: PropsExtractor) {
  customExtractors.push(extractor);
}

// Re-export for convenience
export type { PropsSchema, PropsSchemaField } from "../adapters/types";
