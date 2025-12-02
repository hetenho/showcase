import { applyShadcnPreset } from "../integrations/shadcn";
import { applyBaseUiPreset } from "../integrations/baseUi";
import type { ShowcaseConfig } from "./defaults";

/**
 * Applies preset configurations to the base config.
 * Called automatically when config is loaded.
 */
export async function applyPresets(baseConfig: ShowcaseConfig): Promise<ShowcaseConfig> {
  let config = { ...baseConfig };

  if (config.presets?.includes("shadcn")) {
    const shadcnOverrides = applyShadcnPreset(config);
    config = { ...config, ...shadcnOverrides };
  }

  if (config.presets?.includes("base-ui")) {
    const baseUiOverrides = applyBaseUiPreset(config);
    config = { ...config, ...baseUiOverrides };
  }

  return config;
}

/**
 * Get package.json changes for enabled presets
 */
export function getPresetPackageChanges(presets: string[]): Array<{ description: string; apply: (pkg: any) => void }> {
  const changes: Array<{ description: string; apply: (pkg: any) => void }> = [];

  if (presets.includes("shadcn")) {
    changes.push({
      description: "Add Shadcn UI dependencies (class-variance-authority, clsx, tailwind-merge, etc.)",
      apply: (pkg) => {
        pkg.dependencies ||= {};
        pkg.dependencies["class-variance-authority"] = pkg.dependencies["class-variance-authority"] || "^0.7.0";
        pkg.dependencies["clsx"] = pkg.dependencies["clsx"] || "^2.1.0";
        pkg.dependencies["tailwind-merge"] = pkg.dependencies["tailwind-merge"] || "^2.2.0";
        pkg.devDependencies ||= {};
        pkg.devDependencies["tailwindcss"] = pkg.devDependencies["tailwindcss"] || "^3.4.0";
      },
    });
  }

  if (presets.includes("base-ui")) {
    changes.push({
      description: "Add Base UI dependencies",
      apply: (pkg) => {
        pkg.dependencies ||= {};
        pkg.dependencies["@base-ui-components/react"] = pkg.dependencies["@base-ui-components/react"] || "^1.0.0";
      },
    });
  }

  return changes;
}

