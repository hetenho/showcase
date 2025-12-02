import type { PkgChange } from "./packageManager";

export function switchToReact(): PkgChange[] {
  return [
    {
      description: "Ensure React deps",
      apply: (pkg) => {
        pkg.dependencies ||= {};
        pkg.dependencies.react = pkg.dependencies.react || "^18.3.1";
        pkg.dependencies["react-dom"] = pkg.dependencies["react-dom"] || "^18.3.1";
      },
    },
  ];
}

export function switchToVue(): PkgChange[] {
  return [
    {
      description: "Ensure Vue deps",
      apply: (pkg) => {
        pkg.dependencies ||= {};
        pkg.dependencies.vue = pkg.dependencies.vue || "^3.5.0";
      },
    },
  ];
}

export function switchToSolid(): PkgChange[] {
  return [
    {
      description: "Ensure Solid deps",
      apply: (pkg) => {
        pkg.dependencies ||= {};
        pkg.dependencies["solid-js"] = pkg.dependencies["solid-js"] || "^1.8.0";
        pkg.devDependencies ||= {};
        // Note: solid-js/web is typically re-exported from solid-js, but we list it for clarity
        // In practice, users may need to import from 'solid-js/web' which comes with solid-js
      },
    },
  ];
}
