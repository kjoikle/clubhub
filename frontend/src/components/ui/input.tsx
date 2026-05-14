import * as React from "react";

import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-9 w-full rounded-md border px-3 py-1 text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
          // light mode
          "bg-white text-gray-900 border-gray-300 placeholder:text-gray-500",
          // dark mode
          "dark:bg-gray-800 dark:border-gray-700 dark:text-gray-100 dark:placeholder:text-muted-foreground",
          // focus: use the input background token so the ring blends with the box
          "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--input)] focus-visible:ring-offset-0",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export { Input };
