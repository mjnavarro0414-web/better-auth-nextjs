"use client";

import { useActionState } from "react";

import { resetPasswordAction } from "@/actions/auth";

import { initialFormState } from "@/lib/form-state";
import { FormMessage } from "@/components/ui/Notice";
import { Field } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, formAction] = useActionState(
    resetPasswordAction,
    initialFormState,
  );

  return (
    <form action={formAction} noValidate className="grid gap-5">
      <input type="hidden" name="token" value={token} />
      <FormMessage state={state} />
      <Field
        label="New password"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        minLength={8}
        maxLength={128}
        hint="At least 8 characters."
        errors={state.fieldErrors?.password ?? state.fieldErrors?.token}
      />
      <Field
        label="Confirm new password"
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
        required
        errors={state.fieldErrors?.confirmPassword}
      />
      <SubmitButton pendingLabel="Saving…" className="mt-1">
        Save new password
      </SubmitButton>
    </form>
  );
}
