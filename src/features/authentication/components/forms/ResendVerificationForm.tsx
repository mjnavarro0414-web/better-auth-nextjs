"use client";

import { useActionState } from "react";

import { resendVerificationAction } from "@/actions/auth";

import { initialFormState } from "@/lib/form-state";
import { FormMessage } from "@/components/ui/Notice";
import { Field } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";

export function ResendVerificationForm({
  defaultEmail,
}: {
  defaultEmail?: string;
}) {
  const [state, formAction] = useActionState(
    resendVerificationAction,
    initialFormState,
  );

  return (
    <form action={formAction} noValidate className="grid gap-5">
      <FormMessage state={state} />
      <Field
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
        defaultValue={state.fields?.email ?? defaultEmail}
        errors={state.fieldErrors?.email}
      />
      <SubmitButton variant="secondary" pendingLabel="Sending…">
        Send a new link
      </SubmitButton>
    </form>
  );
}
