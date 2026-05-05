"use client";

import { cn } from "@/lib/utils";

/**
 * Button variants for the ClutchZone design system
 * All buttons include cursor-pointer by default
 */

type ButtonVariant = "primary" | "secondary" | "glass" | "danger" | "purple";
type ButtonSize = "sm" | "md" | "lg" | "xl";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  fullWidth?: boolean;
}

/**
 * Reusable button component following ClutchZone design system
 * DRY principle: All button styles centralized here
 */
export function Button({
  children,
  variant = "primary",
  size = "md",
  isLoading = false,
  fullWidth = false,
  disabled,
  className,
  ...props
}: ButtonProps) {
  const baseStyles =
    "inline-flex items-center justify-center font-bold rounded-xl cursor-pointer transition-all duration-200 select-none";

  const variants: Record<ButtonVariant, string> = {
    primary:
      "bg-neon-green text-black shadow-[0_0_20px_rgba(74,222,128,0.2)] hover:shadow-[0_0_30px_rgba(74,222,128,0.4)] hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed",
    secondary:
      "bg-white/10 text-white border border-white/20 hover:bg-white/20 disabled:opacity-50 disabled:cursor-not-allowed",
    glass:
      "bg-white/5 text-white border border-white/10 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed",
    danger:
      "bg-neon-pink/20 text-neon-pink border border-neon-pink/30 hover:bg-neon-pink/30 disabled:opacity-50 disabled:cursor-not-allowed",
    purple:
      "bg-neon-purple text-white shadow-[0_0_20px_rgba(168,85,247,0.2)] hover:shadow-[0_0_30px_rgba(168,85,247,0.4)] hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed",
  };

  const sizes: Record<ButtonSize, string> = {
    sm: "px-4 py-2 text-sm",
    md: "px-6 py-3 text-base",
    lg: "px-8 py-4 text-lg",
    xl: "px-10 py-5 text-xl",
  };

  return (
    <button
      className={cn(
        baseStyles,
        variants[variant],
        sizes[size],
        fullWidth && "w-full",
        className
      )}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : (
        children
      )}
    </button>
  );
}

/**
 * Ghost button - minimal styling, used for subtle actions
 */
export function GhostButton({
  children,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center px-4 py-2 text-white/50 hover:text-white transition-colors cursor-pointer",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

/**
 * Icon button - circular button for icons
 */
export function IconButton({
  children,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 text-white transition-all cursor-pointer",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
