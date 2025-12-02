export type ShowcaseConfig = {
  componentsDir: string;
  presets?: ("shadcn" | "base-ui")[];
  theme?: "light" | "dark";
};

export const defaults: ShowcaseConfig = {
  componentsDir: "components",
  presets: [],
  theme: "light",
};

export const defineShowcaseConfig = (overrides: Partial<ShowcaseConfig>) => overrides;


