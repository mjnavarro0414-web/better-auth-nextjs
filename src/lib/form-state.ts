/**
 * Shape returned by every form server action and consumed by useActionState.
 * Lives outside "use server" files so Client Components can import it.
 */
export type FormState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<string, string[]>>;
  /** Non-secret values echoed back so inputs keep their value after a failed submit. */
  fields?: Record<string, string>;
};

export const initialFormState: FormState = { status: "idle" };
