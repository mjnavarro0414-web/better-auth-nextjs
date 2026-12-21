"use client";

import { useFormStatus } from "react-dom";

import { buttonStyles } from "@/styles/button-styles";

type SubmitButtonProps = Omit<React.ComponentProps<"button">, "type"> & {
  /** Shown while the form's server action is running. */
  pendingLabel?: string;
  variant?: "primary" | "secondary" | "ghost";
  size?: "md" | "sm";
};

export function SubmitButton({
  children,
  pendingLabel,
  variant,
  size,
  className,
  disabled,
  ...props
}: SubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending || disabled}
      aria-busy={pending}
      className={buttonStyles({ variant, size, className })}
      {...props}
    >
      {pending && pendingLabel ? pendingLabel : children}
    </button>
  );
}
