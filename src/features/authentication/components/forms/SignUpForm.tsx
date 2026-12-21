"use client";

import { useActionState, useState } from "react";
import { Turnstile } from "@marsidev/react-turnstile";

import { signUpAction } from "@/actions/auth";
import { CAPTCHA_ENABLED } from "@/lib/authentication/captcha";

import { initialFormState } from "@/lib/form-state";
import { FormMessage } from "@/components/ui/Notice";
import { Field } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";

export function SignUpForm() {
  const [state, formAction] = useActionState(signUpAction, initialFormState);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);

  return (
    // Spacing scale: 20px between fields, 12px inside the captcha + button group, 24px between the groups.
    <form action={formAction} noValidate className="grid gap-6">
      {CAPTCHA_ENABLED ? (
        <input
          type="hidden"
          name="captchaToken"
          value={captchaToken ?? ""}
          readOnly
        />
      ) : null}

      <div className="grid gap-5">
        <FormMessage state={state} />
        <Field
          label="Name"
          name="name"
          autoComplete="name"
          required
          defaultValue={state.fields?.name}
          errors={state.fieldErrors?.name}
        />
        <Field
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue={state.fields?.email}
          errors={state.fieldErrors?.email}
        />

        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={128}
          hint="At least 8 characters, and not found in known data breaches."
          errors={state.fieldErrors?.password}
          showPasswordToggle
        />
      </div>

      <div className="grid gap-3">
        {CAPTCHA_ENABLED ? (
          <Turnstile
            siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!}
            // Fill the column so the widget lines up with the inputs and the button.
            options={{ size: "flexible" }}
            onSuccess={setCaptchaToken}
            onExpire={() => setCaptchaToken(null)}
          />
        ) : null}

        <SubmitButton
          pendingLabel="Creating account…"
          className="h-11 rounded-xl"
          disabled={CAPTCHA_ENABLED && !captchaToken}
        >
          Create account
        </SubmitButton>
      </div>
    </form>
  );
}
