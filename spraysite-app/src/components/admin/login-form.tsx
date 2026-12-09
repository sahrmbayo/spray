"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { initialActionState, type ActionState } from "@/lib/action-state";
import { inputClass, primaryButton } from "@/lib/styles";

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={`${primaryButton} w-full`} disabled={pending}>
      {pending ? "Signing in…" : label}
    </button>
  );
}

export function LoginForm({
  title,
  description,
  action,
  notice,
}: {
  title: string;
  description: string;
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  notice?: string;
}) {
  const [state, formAction] = useActionState(action, initialActionState);

  return (
    <main className="mx-auto flex min-h-full max-w-md flex-col justify-center px-4 py-16">
      <p className="text-xs uppercase tracking-[0.2em] text-muted">{title}</p>
      <h1 className="mt-3 text-4xl">Sign in</h1>
      <p className="mt-3 text-muted">{description}</p>
      {notice === "inactive" ? (
        <p className="mt-6 rounded-2xl bg-accent-soft px-4 py-3 text-sm" role="status">
          This shop is inactive. Please contact the person who set up the site.
        </p>
      ) : null}
      <form action={formAction} className="mt-8 grid gap-4">
        {state.formError ? (
          <p className="rounded-2xl bg-accent-soft px-4 py-3 text-sm text-danger" role="alert">
            {state.formError}
          </p>
        ) : null}
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            required
            aria-invalid={Boolean(state.fieldErrors?.email)}
            className={inputClass}
          />
          {state.fieldErrors?.email ? (
            <p className="mt-1.5 text-sm text-danger">{state.fieldErrors.email}</p>
          ) : null}
        </div>
        <div>
          <label htmlFor="password" className="mb-1.5 block text-sm font-medium">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            aria-invalid={Boolean(state.fieldErrors?.password)}
            className={inputClass}
          />
          {state.fieldErrors?.password ? (
            <p className="mt-1.5 text-sm text-danger">{state.fieldErrors.password}</p>
          ) : null}
        </div>
        <SubmitButton label="Sign in" />
      </form>
    </main>
  );
}
