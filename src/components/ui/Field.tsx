"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Eye, EyeOff } from "lucide-react";

type FieldProps = React.ComponentProps<"input"> & {
  label: string;
  name: string;
  errors?: string[];
  hint?: React.ReactNode;
  labelAction?: React.ReactNode;
  showPasswordToggle?: boolean;
};

export function Field({
  label,
  name,
  errors,
  hint,
  labelAction,
  showPasswordToggle = false,
  id,
  className,
  type,
  ...props
}: FieldProps) {
  const [showPassword, setShowPassword] = useState(false);

  const inputId = id ?? name;
  const error = errors?.[0];
  const descriptionId = `${inputId}-description`;
  const description = error ?? hint;

  const isPassword = type === "password";
  const inputType = isPassword && showPassword ? "text" : type;

  return (
    <div className="grid gap-2">
      <div className="flex items-baseline justify-between gap-4">
        <label
          htmlFor={inputId}
          className="text-xs font-medium"
        >
          {label}
        </label>
        {labelAction}
      </div>

      <div className="relative">
        <input
          id={inputId}
          name={name}
          type={inputType}
          aria-invalid={error ? true : undefined}
          aria-describedby={description ? descriptionId : undefined}
          className={cn(
            "h-11 w-full rounded-xl border border-line bg-surface px-3.5 text-sm text-ink transition-colors outline-none",
            "placeholder:text-ink-subtle focus-visible:border-accent focus-visible:ring-3 focus-visible:ring-accent/20",
            "aria-invalid:border-danger aria-invalid:focus-visible:ring-danger/20",
            showPasswordToggle && isPassword && "pr-11",
            className,
          )}
          {...props}
        />

        {showPasswordToggle && isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            className="absolute inset-y-0 right-0 flex items-center justify-center px-3 text-ink-subtle transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-accent"
          >
            {showPassword ? (
              <EyeOff size={18} aria-hidden="true" />
            ) : (
              <Eye size={18} aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {description ? (
        <p
          id={descriptionId}
          className={cn(
            "text-xs leading-snug",
            error ? "text-danger" : "text-ink-subtle",
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
