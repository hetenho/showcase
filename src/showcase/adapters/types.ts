export type FrameworkName = "react" | "vue" | "solid" | "angular" | "lit";

export type ComponentEntry = {
  id: string; // e.g., "react/ui/Button"
  framework: FrameworkName;
  import: () => Promise<unknown>; // dynamic import function
  path: string; // file path
};

export type PropsSchemaField = {
  name: string;
  type: string;
  default?: unknown;
  options?: unknown[];
  min?: number;
  max?: number;
};

export type PropsSchema = {
  fields: PropsSchemaField[];
};

export interface ShowcaseAdapter {
  name: FrameworkName;
  canRender: (entry: ComponentEntry) => boolean;
  mount: (opts: {
    host: ShadowRoot;
    entry: ComponentEntry;
    props: Record<string, unknown>;
    onError?: (e: unknown) => void;
  }) => () => void; // returns unmount
  getPropsSchema?: (entry: ComponentEntry) => Promise<PropsSchema | null>;
}


