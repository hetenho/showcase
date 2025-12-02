import { defaults, type ShowcaseConfig } from "./defaults";
import { applyPresets } from "./applyPresets";

// Loads optional showcase.config.ts (or .js) from project root at runtime via Vite alias.
// If not found, returns defaults.
// Automatically applies preset configurations when enabled.
export async function loadShowcaseConfig(): Promise<ShowcaseConfig> {
  try {
    // Using Vite's glob to optionally import a root-level config file.
    const matches = import.meta.glob<{ default: Partial<ShowcaseConfig> }>(
      [
        "/showcase.config.ts",
        "/showcase.config.js",
        "/showcase.config.mts",
        "/showcase.config.cjs",
      ],
      { eager: true }
    );

    const first = Object.values(matches)[0];
    if (first && first.default) {
      const baseConfig = { ...defaults, ...first.default };
      // Apply preset configurations
      return await applyPresets(baseConfig);
    }
  } catch (_e) {
    // ignore - use defaults
  }
  const baseConfig = { ...defaults };
  return await applyPresets(baseConfig);
}
