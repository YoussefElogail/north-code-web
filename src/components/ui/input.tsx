import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type, ...props }, ref) => {
  return (
    <input
      type={type}
      className={cn(
        "flex h-11 w-full rounded-lg border border-nc-border bg-nc-midnight px-3.5 py-2 text-sm text-white placeholder:text-nc-muted transition-colors focus-visible:outline-none focus-visible:border-nc-indigo focus-visible:ring-2 focus-visible:ring-nc-indigo/25 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Input.displayName = "Input";
