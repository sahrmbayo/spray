"use client";

import { useMemo, useState } from "react";
import { ProductCard } from "@/components/shop/product-card";
import type { ShopCard } from "@/lib/catalog";

export function ProductGrid({ products }: { products: ShopCard[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const categories = useMemo(() => {
    const names = Array.from(new Set(products.map((product) => product.category)));
    names.sort((a, b) => a.localeCompare(b));
    return ["All", ...names];
  }, [products]);

  const filtered = products.filter((product) => {
    const haystack = `${product.name} ${product.size} ${product.category} ${product.scentNotes ?? ""}`.toLowerCase();
    const matchesQuery = haystack.includes(query.trim().toLowerCase());
    const matchesCategory = category === "All" || product.category === category;
    return matchesQuery && matchesCategory;
  });

  if (products.length === 0) {
    return (
      <p className="rounded-3xl border border-dashed border-line px-6 py-16 text-center text-muted">
        Nothing is listed yet. Please check back soon.
      </p>
    );
  }

  return (
    <div>
      <div className="flex flex-col gap-4">
        <div>
          <label htmlFor="product-search" className="mb-1.5 block text-sm font-medium">
            Search
          </label>
          <input
            id="product-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name or scent"
            className="min-h-12 w-full rounded-2xl border border-line bg-white px-4 text-base"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Categories">
          {categories.map((item) => {
            const selected = item === category;
            return (
              <button
                key={item}
                type="button"
                aria-pressed={selected}
                onClick={() => setCategory(item)}
                className={`min-h-11 shrink-0 rounded-full px-4 text-sm ${
                  selected ? "bg-ink text-paper" : "border border-line bg-white text-ink"
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>

      <p className="mt-6 text-sm text-muted" aria-live="polite">
        {filtered.length} {filtered.length === 1 ? "product" : "products"}
      </p>

      {filtered.length === 0 ? (
        <p className="mt-6 text-muted">No sprays match that search.</p>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((product, index) => (
            <li key={product.id} className="min-w-0">
              <ProductCard product={product} priority={index < 2} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
