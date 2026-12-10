import * as React from "react";
import { cn } from "@/lib/utils";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        "flex min-h-[120px] w-full rounded-lg border border-nc-border bg-nc-midnight px-3.5 py-2.5 text-sm text-white placeholder:text-nc-muted transition-colors focus-visible:outline-none focus-visible:border-nc-indigo focus-visible:ring-2 focus-visible:ring-nc-indigo/25 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";
