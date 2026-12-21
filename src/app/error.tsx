"use client";

import { buttonStyles } from "@/styles/button-styles";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-xl font-semibold">Something went wrong</h1>
      <p className="text-sm text-ink-muted">Try again in a moment.</p>
      <button type="button" onClick={reset} className={buttonStyles()}>
        Try again
      </button>
    </main>
  );
}
