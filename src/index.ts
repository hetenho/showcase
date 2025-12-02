// Main library entry point for showcase package
export { ShowcaseRouterProvider } from './showcase/router';
export { defineShowcaseConfig } from './showcase/config/defaults';
export type { ShowcaseConfig } from './showcase/config/defaults';
export { loadShowcaseConfig } from './showcase/config/loadConfig';
export { createRegistry } from './showcase/meta/componentRegistry';
export type { ComponentRegistry } from './showcase/meta/componentRegistry';
export type { ComponentEntry, FrameworkName, PropsSchema, PropsSchemaField } from './showcase/adapters/types';

