import * as React from "react";
import { cn } from "@/lib/utils";

export const fieldClass =
  "block w-full rounded-xl border border-ink/20 bg-white px-4 py-3 text-base text-ink placeholder:text-graphite/70 focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/30 aria-[invalid=true]:border-error";

export function Input({ className, ...props }: React.ComponentProps<"input">) {
  return <input className={cn(fieldClass, "h-12", className)} {...props} />;
}

export function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return <textarea className={cn(fieldClass, className)} {...props} />;
}

export function Select({ className, ...props }: React.ComponentProps<"select">) {
  return <select className={cn(fieldClass, "h-12 appearance-none", className)} {...props} />;
}
