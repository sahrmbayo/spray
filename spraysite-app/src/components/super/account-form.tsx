"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { initialActionState, type ActionState } from "@/lib/action-state";
import { inputClass, primaryButton } from "@/lib/styles";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={`${primaryButton} w-full sm:w-auto`} disabled={pending}>
      {pending ? "Saving…" : "Save account"}
    </button>
  );
}

export function AccountForm({
  action,
  email,
  saved,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  email: string;
  saved: boolean;
}) {
  const [state, formAction] = useActionState(action, initialActionState);

  return (
    <form action={formAction} className="grid gap-5">
      {saved && !state.formError ? (
        <p className="rounded-2xl bg-accent-soft px-4 py-3 text-sm" role="status">
          Saved. Sign in with this email next time.
        </p>
      ) : null}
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
          defaultValue={email}
          autoComplete="username"
          required
          className={inputClass}
        />
        {state.fieldErrors?.email ? (
          <p className="mt-1.5 text-sm text-danger">{state.fieldErrors.email}</p>
        ) : null}
      </div>
      <div>
        <label htmlFor="currentPassword" className="mb-1.5 block text-sm font-medium">
          Current password
        </label>
        <input
          id="currentPassword"
          name="currentPassword"
          type="password"
          autoComplete="current-password"
          required
          className={inputClass}
        />
        {state.fieldErrors?.currentPassword ? (
          <p className="mt-1.5 text-sm text-danger">{state.fieldErrors.currentPassword}</p>
        ) : null}
      </div>
      <div>
        <label htmlFor="newPassword" className="mb-1.5 block text-sm font-medium">
          New password
        </label>
        <input
          id="newPassword"
          name="newPassword"
          type="password"
          autoComplete="new-password"
          className={inputClass}
        />
        <p className="mt-1.5 text-sm text-muted">
          Leave this blank to keep the current password. A new password needs at least 8 characters.
        </p>
        {state.fieldErrors?.newPassword ? (
          <p className="mt-1.5 text-sm text-danger">{state.fieldErrors.newPassword}</p>
        ) : null}
      </div>
      <SubmitButton />
    </form>
  );
}
