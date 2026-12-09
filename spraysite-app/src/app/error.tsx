"use client";

import { primaryButton } from "@/lib/styles";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-full max-w-lg flex-col justify-center gap-4 px-6 py-24">
      <p className="text-xs uppercase tracking-[0.2em] text-muted">Something went wrong</p>
      <h1 className="text-4xl">Please try that again.</h1>
      <button type="button" onClick={reset} className={`${primaryButton} w-fit`}>
        Try again
      </button>
    </main>
  );
}
