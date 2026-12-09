"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { saveShopSettings } from "@/lib/actions/settings";
import { initialActionState } from "@/lib/action-state";
import { inputClass, primaryButton } from "@/lib/styles";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={`${primaryButton} w-full sm:w-auto`} disabled={pending}>
      {pending ? "Saving…" : "Save shop settings"}
    </button>
  );
}

export function SettingsForm({
  values,
}: {
  values: {
    name: string;
    tagline: string;
    place: string;
    whatsappNumber: string;
    instagramUrl: string;
    facebookUrl: string;
    tiktokUrl: string;
    heroHeadline: string;
    announcement: string;
    logoUrl: string | null;
  };
}) {
  const [state, formAction] = useActionState(saveShopSettings, initialActionState);
  const [preview, setPreview] = useState(values.logoUrl);
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="grid gap-5">
      {state.formError ? (
        <p className="rounded-2xl bg-accent-soft px-4 py-3 text-sm text-danger" role="alert">
          {state.formError}
        </p>
      ) : null}
      <div>
        <label htmlFor="name" className="mb-1.5 block text-sm font-medium">
          Shop name
        </label>
        <input id="name" name="name" defaultValue={values.name} required className={inputClass} />
        <p className="mt-1.5 text-sm text-muted">This is the name customers see on the shop and in WhatsApp messages.</p>
        {errors.name ? <p className="mt-1.5 text-sm text-danger">{errors.name}</p> : null}
      </div>
      <div>
        <label htmlFor="heroHeadline" className="mb-1.5 block text-sm font-medium">
          Hero headline
        </label>
        <input id="heroHeadline" name="heroHeadline" defaultValue={values.heroHeadline} required className={inputClass} />
        {errors.heroHeadline ? <p className="mt-1.5 text-sm text-danger">{errors.heroHeadline}</p> : null}
      </div>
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
        <p className="mt-1.5 text-sm text-muted">Where the shop is, such as Freetown, Lumley. Shown under the shop name.</p>
        {errors.place ? <p className="mt-1.5 text-sm text-danger">{errors.place}</p> : null}
      </div>
      <div>
        <label htmlFor="announcement" className="mb-1.5 block text-sm font-medium">
          Announcement banner
        </label>
        <textarea
          id="announcement"
          name="announcement"
          defaultValue={values.announcement}
          rows={3}
          className={`${inputClass} min-h-24 py-3`}
        />
        <p className="mt-1.5 text-sm text-muted">Leave this blank to hide the banner.</p>
        {errors.announcement ? <p className="mt-1.5 text-sm text-danger">{errors.announcement}</p> : null}
      </div>
      <div>
        <label htmlFor="whatsappNumber" className="mb-1.5 block text-sm font-medium">
          WhatsApp number
        </label>
        <input
          id="whatsappNumber"
          name="whatsappNumber"
          defaultValue={values.whatsappNumber}
          inputMode="numeric"
          required
          className={inputClass}
        />
        <p className="mt-1.5 text-sm text-muted">Country code and digits only, with no plus sign.</p>
        {errors.whatsappNumber ? <p className="mt-1.5 text-sm text-danger">{errors.whatsappNumber}</p> : null}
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
      <div>
        <label htmlFor="logo" className="mb-1.5 block text-sm font-medium">
          Logo
        </label>
        {preview ? (
          <div className="mb-3 h-16 w-16 overflow-hidden rounded-full bg-accent-soft">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={preview} alt="" className="h-full w-full object-cover" />
          </div>
        ) : null}
        <input
          id="logo"
          name="logo"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) setPreview(URL.createObjectURL(file));
          }}
          className="block w-full text-sm"
        />
        {errors.logo ? <p className="mt-1.5 text-sm text-danger">{errors.logo}</p> : null}
      </div>
      <SubmitButton />
    </form>
  );
}
