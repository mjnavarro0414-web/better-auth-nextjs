"use client";

import { useActionState } from "react";

import { forgotPasswordAction } from "@/actions/auth";

import { initialFormState } from "@/lib/form-state";
import { Field } from "@/components/ui/Field";
import { FormMessage } from "@/components/ui/Notice";
import { SubmitButton } from "@/components/ui/SubmitButton";

export function ForgotPasswordForm() {
  const [state, formAction] = useActionState(
    forgotPasswordAction,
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
        defaultValue={state.fields?.email}
        errors={state.fieldErrors?.email}
      />
      <SubmitButton pendingLabel="Sending link…" className="mt-1">
        {state.status === "success" ? "Send another link" : "Send reset link"}
      </SubmitButton>
    </form>
  );
}
