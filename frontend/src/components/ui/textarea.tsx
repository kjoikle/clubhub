import * as React from "react";

import { cn } from "@/lib/utils";

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentProps<"textarea">
>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        "flex min-h-[60px] w-full rounded-md border px-3 py-2 text-base shadow-sm disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        // light mode
        "bg-white text-gray-900 border-gray-300 placeholder:text-gray-500",
        // dark mode
        "dark:bg-gray-800 dark:border-gray-700 dark:text-gray-100 dark:placeholder:text-muted-foreground",
        // focus: blend ring with input background
        "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--input)] focus-visible:ring-offset-0",
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

export { Textarea };
