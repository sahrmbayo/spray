"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { initialActionState, type ActionState } from "@/lib/action-state";
import Link from "next/link";
import { productPath } from "@/lib/site";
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

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1.5 text-sm text-danger">{message}</p>;
}

export function ProductForm({
  action,
  currency,
  submitLabel,
  values,
  categories,
  businessSlug,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  currency: string;
  submitLabel: string;
  categories: { id: string; name: string }[];
  businessSlug: string;
  values: {
    id?: string;
    name: string;
    slug: string;
    description: string;
    price: string;
    size: string;
    categoryId: string;
    scentNotes: string;
    sortOrder: string;
    inStock: boolean;
    isVisible: boolean;
    featured: boolean;
    bestSeller: boolean;
    imageUrl: string | null;
  };
}) {
  const [state, formAction] = useActionState(action, initialActionState);
  const [name, setName] = useState(values.name);
  const [slug, setSlug] = useState(values.slug);
  const [slugTouched, setSlugTouched] = useState(Boolean(values.id));
  const [preview, setPreview] = useState(values.imageUrl);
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
          Name
        </label>
        <input
          id="name"
          name="name"
          value={name}
          onChange={(event) => {
            const next = event.target.value;
            setName(next);
            if (!slugTouched) setSlug(slugify(next));
          }}
          required
          aria-invalid={Boolean(errors.name)}
          className={inputClass}
        />
        <FieldError message={errors.name} />
      </div>

      <div>
        <label htmlFor="slug" className="mb-1.5 block text-sm font-medium">
          Link name
        </label>
        <input
          id="slug"
          name="slug"
          value={slug}
          onChange={(event) => {
            setSlugTouched(true);
            setSlug(event.target.value);
          }}
          onBlur={() => setSlug(slugify(slug))}
          required
          aria-invalid={Boolean(errors.slug)}
          className={inputClass}
        />
        {values.id && slug ? (
          <Link
            href={productPath(businessSlug, slugify(slug))}
            className="mt-1.5 inline-block text-sm underline underline-offset-4"
          >
            Open product
          </Link>
        ) : (
          <p className="mt-1.5 text-sm text-muted">This becomes the product link. You can edit it.</p>
        )}
        <FieldError message={errors.slug} />
      </div>

      <div>
        <label htmlFor="price" className="mb-1.5 block text-sm font-medium">
          Price ({currency})
        </label>
        <input
          id="price"
          name="price"
          inputMode="decimal"
          defaultValue={values.price}
          placeholder="45.00"
          required
          aria-invalid={Boolean(errors.price)}
          className={inputClass}
        />
        <p className="mt-1.5 text-sm text-muted">Enter the amount customers see, such as 45.00.</p>
        <FieldError message={errors.price} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="size" className="mb-1.5 block text-sm font-medium">
            Size
          </label>
          <input
            id="size"
            name="size"
            defaultValue={values.size}
            placeholder="100ml, Medium, or 42"
            required
            aria-invalid={Boolean(errors.size)}
            className={inputClass}
          />
          <FieldError message={errors.size} />
        </div>
        <div>
          <label htmlFor="categoryId" className="mb-1.5 block text-sm font-medium">
            Category
          </label>
          <select
            id="categoryId"
            name="categoryId"
            defaultValue={values.categoryId}
            required
            disabled={categories.length === 0}
            aria-invalid={Boolean(errors.categoryId)}
            className={inputClass}
          >
            {categories.length === 0 ? <option value="">No categories yet</option> : null}
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <p className="mt-1.5 text-sm text-muted">The platform admin chooses this list.</p>
          <FieldError message={errors.categoryId} />
        </div>
      </div>

      <div>
        <label htmlFor="scentNotes" className="mb-1.5 block text-sm font-medium">
          Scent notes
        </label>
        <input
          id="scentNotes"
          name="scentNotes"
          defaultValue={values.scentNotes}
          placeholder="Rose, cedar, musk"
          aria-invalid={Boolean(errors.scentNotes)}
          className={inputClass}
        />
        <p className="mt-1.5 text-sm text-muted">Optional. Leave this blank for bags, shoes, and other products.</p>
        <FieldError message={errors.scentNotes} />
      </div>

      <div>
        <label htmlFor="description" className="mb-1.5 block text-sm font-medium">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          defaultValue={values.description}
          required
          rows={5}
          aria-invalid={Boolean(errors.description)}
          className={`${inputClass} min-h-32 py-3`}
        />
        <FieldError message={errors.description} />
      </div>

      <div>
        <label htmlFor="sortOrder" className="mb-1.5 block text-sm font-medium">
          Sort order
        </label>
        <input
          id="sortOrder"
          name="sortOrder"
          inputMode="numeric"
          defaultValue={values.sortOrder}
          aria-invalid={Boolean(errors.sortOrder)}
          className={inputClass}
        />
        <p className="mt-1.5 text-sm text-muted">Lower numbers appear first.</p>
        <FieldError message={errors.sortOrder} />
      </div>

      <fieldset className="grid gap-3">
        <legend className="mb-1 text-sm font-medium">Status</legend>
        <label className="flex min-h-12 items-center gap-3 rounded-2xl border border-line bg-white px-4">
          <input type="checkbox" name="inStock" defaultChecked={values.inStock} className="h-5 w-5" />
          In stock
        </label>
        <label className="flex min-h-12 items-center gap-3 rounded-2xl border border-line bg-white px-4">
          <input type="checkbox" name="isVisible" defaultChecked={values.isVisible} className="h-5 w-5" />
          Visible on the shop
        </label>
        <label className="flex min-h-12 items-center gap-3 rounded-2xl border border-line bg-white px-4">
          <input type="checkbox" name="featured" defaultChecked={values.featured} className="h-5 w-5" />
          Most popular
        </label>
        <label className="flex min-h-12 items-center gap-3 rounded-2xl border border-line bg-white px-4">
          <input type="checkbox" name="bestSeller" defaultChecked={values.bestSeller} className="h-5 w-5" />
          Best seller
        </label>
      </fieldset>
      <p className="-mt-1 text-sm text-muted">
        Most popular and best seller are chosen by you. They show as their own rows on the shop.
      </p>

      <div>
        <label htmlFor="image" className="mb-1.5 block text-sm font-medium">
          Photo
        </label>
        {preview ? (
          <div className="mb-3 aspect-[4/5] max-w-56 overflow-hidden rounded-3xl bg-accent-soft">
            {/* Blob previews are local only. Saved photos use next/image on the shop. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={preview} alt="" className="h-full w-full object-cover" />
          </div>
        ) : null}
        <input
          id="image"
          name="image"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          aria-invalid={Boolean(errors.image)}
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) setPreview(URL.createObjectURL(file));
          }}
          className="block w-full text-sm"
        />
        <p className="mt-1.5 text-sm text-muted">JPG, PNG, or WebP. Maximum 5 MB.</p>
        <FieldError message={errors.image} />
      </div>

      <SubmitButton label={submitLabel} />
    </form>
  );
}
