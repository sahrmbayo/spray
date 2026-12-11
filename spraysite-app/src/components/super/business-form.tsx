"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { initialActionState, type ActionState } from "@/lib/action-state";
import { LEONE_LABEL, LEONE_SYMBOL } from "@/lib/money";
import Link from "next/link";
import { shopPath } from "@/lib/site";
import { slugify } from "@/lib/slug";
import { inputClass, primaryButton } from "@/lib/styles";

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={`${primaryButton} w-full sm:w-auto`} disabled={pending}>
      {pending ? "Saving…" : label}
    </button>
  );
}

export function BusinessForm({
  action,
  submitLabel,
  passwordHint,
  values,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  submitLabel: string;
  passwordHint: string;
  values: {
    id?: string;
    name: string;
    slug: string;
    whatsappNumber: string;
    tagline: string;
    place: string;
    instagramUrl: string;
    facebookUrl: string;
    tiktokUrl: string;
    isActive: boolean;
    ownerEmail: string;
  };
}) {
  const [state, formAction] = useActionState(action, initialActionState);
  const [name, setName] = useState(values.name);
  const [slug, setSlug] = useState(values.slug);
  const [slugTouched, setSlugTouched] = useState(Boolean(values.id));
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="grid gap-5">
      {values.id ? <input type="hidden" name="id" value={values.id} /> : null}
      {state.formError ? (
        <p className="rounded-2xl bg-accent-soft px-4 py-3 text-sm text-danger" role="alert">
          {state.formError}
        </p>
      ) : null}
      <div>
        <label htmlFor="name" className="mb-1.5 block text-sm font-medium">
          Shop name
        </label>
        <input
          id="name"
          name="name"
          value={name}
          required
          onChange={(event) => {
            const next = event.target.value;
            setName(next);
            if (!slugTouched) setSlug(slugify(next));
          }}
          className={inputClass}
        />
        {errors.name ? <p className="mt-1.5 text-sm text-danger">{errors.name}</p> : null}
      </div>
      <div>
        <label htmlFor="slug" className="mb-1.5 block text-sm font-medium">
          Link name
        </label>
        <input
          id="slug"
          name="slug"
          value={slug}
          required
          onChange={(event) => {
            setSlugTouched(true);
            setSlug(event.target.value);
          }}
          onBlur={() => setSlug(slugify(slug))}
          className={inputClass}
        />
        {values.id && slug ? (
          <Link href={shopPath(slug)} className="mt-1.5 inline-block text-sm underline underline-offset-4">
            Open shop
          </Link>
        ) : (
          <p className="mt-1.5 text-sm text-muted">The public shop lives at /s/{slug || "link-name"}.</p>
        )}
        {errors.slug ? <p className="mt-1.5 text-sm text-danger">{errors.slug}</p> : null}
      </div>
      <div>
        <label htmlFor="whatsappNumber" className="mb-1.5 block text-sm font-medium">
          WhatsApp number
        </label>
        <input
          id="whatsappNumber"
          name="whatsappNumber"
          defaultValue={values.whatsappNumber}
          required
          inputMode="numeric"
          className={inputClass}
        />
        {errors.whatsappNumber ? <p className="mt-1.5 text-sm text-danger">{errors.whatsappNumber}</p> : null}
      </div>
      <p className="rounded-2xl bg-accent-soft px-4 py-3 text-sm">
        Prices on every shop use the {LEONE_LABEL.toLowerCase()} ({LEONE_SYMBOL}).
      </p>
      <div>
        <label htmlFor="tagline" className="mb-1.5 block text-sm font-medium">
          Tagline
        </label>
        <input id="tagline" name="tagline" defaultValue={values.tagline} className={inputClass} />
        {errors.tagline ? <p className="mt-1.5 text-sm text-danger">{errors.tagline}</p> : null}
      </div>
      <div>
        <label htmlFor="place" className="mb-1.5 block text-sm font-medium">
          Place
        </label>
        <input id="place" name="place" defaultValue={values.place} className={inputClass} />
        <p className="mt-1.5 text-sm text-muted">Where the shop is, such as Freetown, Lumley.</p>
        {errors.place ? <p className="mt-1.5 text-sm text-danger">{errors.place}</p> : null}
      </div>
      <div>
        <label htmlFor="instagramUrl" className="mb-1.5 block text-sm font-medium">
          Instagram
        </label>
        <input id="instagramUrl" name="instagramUrl" defaultValue={values.instagramUrl} className={inputClass} />
        {errors.instagramUrl ? <p className="mt-1.5 text-sm text-danger">{errors.instagramUrl}</p> : null}
      </div>
      <div>
        <label htmlFor="facebookUrl" className="mb-1.5 block text-sm font-medium">
          Facebook
        </label>
        <input id="facebookUrl" name="facebookUrl" defaultValue={values.facebookUrl} className={inputClass} />
        {errors.facebookUrl ? <p className="mt-1.5 text-sm text-danger">{errors.facebookUrl}</p> : null}
      </div>
      <div>
        <label htmlFor="tiktokUrl" className="mb-1.5 block text-sm font-medium">
          TikTok
        </label>
        <input id="tiktokUrl" name="tiktokUrl" defaultValue={values.tiktokUrl} className={inputClass} />
        {errors.tiktokUrl ? <p className="mt-1.5 text-sm text-danger">{errors.tiktokUrl}</p> : null}
      </div>
      <label className="flex min-h-12 items-center gap-3 rounded-2xl border border-line bg-white px-4">
        <input type="checkbox" name="isActive" defaultChecked={values.isActive} className="h-5 w-5" />
        Shop is active
      </label>
      <div>
        <label htmlFor="ownerEmail" className="mb-1.5 block text-sm font-medium">
          Business email
        </label>
        <input
          id="ownerEmail"
          name="ownerEmail"
          type="email"
          defaultValue={values.ownerEmail}
          required
          autoComplete="off"
          className={inputClass}
        />
        {errors.ownerEmail ? <p className="mt-1.5 text-sm text-danger">{errors.ownerEmail}</p> : null}
      </div>
      <div>
        <label htmlFor="ownerPassword" className="mb-1.5 block text-sm font-medium">
          Business password
        </label>
        <input
          id="ownerPassword"
          name="ownerPassword"
          type="password"
          autoComplete="new-password"
          className={inputClass}
        />
        <p className="mt-1.5 text-sm text-muted">{passwordHint}</p>
        {errors.ownerPassword ? <p className="mt-1.5 text-sm text-danger">{errors.ownerPassword}</p> : null}
      </div>
      <SubmitButton label={submitLabel} />
    </form>
  );
}
