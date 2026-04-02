import * as React from "react";

import { cn } from "@shared/lib/utils";

function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label
      data-slot="label"
      className={cn("mb-1 inline-block text-sm font-medium", className)}
      {...props}
    />
  );
}

export { Label };
