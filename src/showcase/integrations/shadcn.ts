import type { ShowcaseConfig } from "../config/defaults";

/**
 * Shadcn UI preset integration.
 * When enabled, this preset:
 * - Adds Shadcn-specific component examples
 * - Configures props extraction for Shadcn patterns
 * - Sets up component discovery from @/components/ui
 */
export function applyShadcnPreset(config: ShowcaseConfig): Partial<ShowcaseConfig> {
  return {
    componentsDir: config.componentsDir || "src/components",
    // Shadcn components are typically in @/components/ui
    // This could be extended to support alias-based discovery
  };
}

/**
 * Scaffolds a sample Shadcn Button component
 */
export function scaffoldShadcnButton(framework: "react" | "vue" | "solid"): string {
  if (framework === "react") {
    return `import * as React from "react"
import { cn } from "@/lib/utils"

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link"
  size?: "default" | "sm" | "lg" | "icon"
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", ...props }, ref) => {
    return (
      <button
        className={cn(
          "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          "disabled:pointer-events-none disabled:opacity-50",
          {
            "bg-primary text-primary-foreground hover:bg-primary/90": variant === "default",
            "bg-destructive text-destructive-foreground hover:bg-destructive/90": variant === "destructive",
            "border border-input bg-background hover:bg-accent": variant === "outline",
            "bg-secondary text-secondary-foreground hover:bg-secondary/80": variant === "secondary",
            "hover:bg-accent hover:text-accent-foreground": variant === "ghost",
            "text-primary underline-offset-4 hover:underline": variant === "link",
          },
          {
            "h-10 px-4 py-2": size === "default",
            "h-9 rounded-md px-3": size === "sm",
            "h-11 rounded-md px-8": size === "lg",
            "h-10 w-10": size === "icon",
          },
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button }
`;
  }
  return `// ${framework} Shadcn Button - scaffold not implemented yet`;
}