import type { FormState } from "@/lib/form-state";
import { cn } from "@/lib/utils";

export function Notice({
  tone,
  children,
}: {
  tone: "error" | "success";
  children: React.ReactNode;
}) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "rounded-lg px-3.5 py-3 text-sm leading-relaxed",
        tone === "error"
          ? "bg-danger-soft text-danger"
          : "bg-accent-soft text-accent",
      )}
    >
      {children}
    </div>
  );
}

/** Renders the top-level message from a server action, if any. */
export function FormMessage({ state }: { state: FormState }) {
  if (!state.message || state.status === "idle") return null;
  return <Notice tone={state.status}>{state.message}</Notice>;
}
