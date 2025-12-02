import type { ShowcaseConfig } from "../config/defaults";

/**
 * Base UI preset integration.
 * When enabled, this preset:
 * - Adds Base UI-specific component examples
 * - Configures props extraction for Base UI patterns
 * - Sets up component discovery
 */
export function applyBaseUiPreset(config: ShowcaseConfig): Partial<ShowcaseConfig> {
  return {
    componentsDir: config.componentsDir || "src/components",
  };
}

/**
 * Scaffolds a sample Base UI Button component
 */
export function scaffoldBaseUiButton(framework: "react" | "vue" | "solid"): string {
  if (framework === "react") {
    return `import * as React from "react"
import { Button as BaseButton, ButtonProps as BaseButtonProps } from "@base-ui-components/react"

export interface ButtonProps extends BaseButtonProps {
  variant?: "primary" | "secondary" | "tertiary"
  size?: "sm" | "md" | "lg"
}

export function Button({
  variant = "primary",
  size = "md",
  children,
  ...props
}: ButtonProps) {
  return (
    <BaseButton
      {...props}
      slotProps={{
        root: {
          className: \`base-ui-button variant-\${variant} size-\${size}\`,
        },
      }}
    >
      {children}
    </BaseButton>
  )
}
`;
  }
  return `// ${framework} Base UI Button - scaffold not implemented yet`;
}