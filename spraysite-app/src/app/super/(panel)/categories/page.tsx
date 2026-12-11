import {
  createCategoryAction,
  deleteCategoryAction,
  renameCategoryAction,
} from "@/lib/actions/categories";
import { listCategories } from "@/lib/categories";
import { inputClass, primaryButton, quietButton } from "@/lib/styles";

const errors: Record<string, string> = {
  name: "Enter a category name.",
  taken: "That category already exists.",
  used: "Products are using this category, so it cannot be removed.",
  missing: "That category could not be found.",
};

export default async function CategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const categories = await listCategories();
  const message = error ? errors[error] : null;

  return (
    <div>
      <h1 className="text-4xl">Categories</h1>
      <p className="mt-2 max-w-2xl text-muted">
        These are the choices a shop can put on a product. Bags, shoes, perfume, and anything else you add here.
      </p>
      {message ? (
        <p className="mt-4 rounded-2xl bg-accent-soft px-4 py-3 text-sm text-danger" role="alert">
          {message}
        </p>
      ) : null}

      <form action={createCategoryAction} className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="min-w-0 flex-1">
          <label htmlFor="new-category" className="mb-1.5 block text-sm font-medium">
            New category
          </label>
          <input id="new-category" name="name" required maxLength={40} className={inputClass} />
        </div>
        <button type="submit" className={primaryButton}>
          Add category
        </button>
      </form>

      {categories.length === 0 ? (
        <p className="mt-8 rounded-3xl border border-dashed border-line px-6 py-16 text-center text-muted">
          No categories yet.
        </p>
      ) : (
        <ul className="mt-8 grid gap-3">
          {categories.map((category) => (
            <li key={category.id} className="rounded-3xl border border-line bg-white p-4">
              <form action={renameCategoryAction} className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <input type="hidden" name="id" value={category.id} />
                <label className="sr-only" htmlFor={`category-${category.id}`}>
                  Category name
                </label>
                <input
                  id={`category-${category.id}`}
                  name="name"
                  defaultValue={category.name}
                  required
                  maxLength={40}
                  className={inputClass}
                />
                <button type="submit" className={quietButton}>
                  Save
                </button>
              </form>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-muted">
                  {category._count.products} {category._count.products === 1 ? "product" : "products"}
                </p>
                <form action={deleteCategoryAction}>
                  <input type="hidden" name="id" value={category.id} />
                  <button type="submit" className={quietButton}>
                    Remove
                  </button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
