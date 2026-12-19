import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

/**
 * Shadcn/UI button with a restrained variant set.
 * `asChild` lets Link/anchor elements inherit the button styles.
 */
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-gradient-to-b from-primary to-[hsl(221_88%_47%)] text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_1px_2px_rgba(22,104,243,0.28),0_6px_16px_-6px_rgba(22,104,243,0.45)] hover:brightness-[1.06] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_4px_rgba(22,104,243,0.32),0_10px_22px_-6px_rgba(22,104,243,0.55)]",
        secondary:
          "bg-secondary text-secondary-foreground shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:bg-secondary/80",
        outline:
          "border border-border/90 bg-card text-foreground shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-white/[0.1] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] hover:bg-muted/70 hover:border-border",
        ghost: "text-foreground hover:bg-muted/70",
        link: "text-primary underline-offset-4 hover:underline",
        inverse:
          "bg-white text-slate-900 shadow-[0_2px_8px_rgba(0,0,0,0.14)] hover:bg-white/95",
        "inverse-outline":
          "border border-white/20 text-white hover:bg-white/10",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-lg px-3",
        lg: "h-12 px-6 text-[15px]",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
