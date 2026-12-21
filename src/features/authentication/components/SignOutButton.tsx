import { signOutAction } from "@/actions/auth";
import { SubmitButton } from "@/components/ui/SubmitButton";

export function SignOutButton() {
  return (
    <form action={signOutAction}>
      <SubmitButton variant="ghost" size="sm" pendingLabel="Signing out…">
        Sign out
      </SubmitButton>
    </form>
  );
}
