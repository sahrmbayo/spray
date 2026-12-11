"use client";

import { useState } from "react";
import { ProductCard } from "@/components/shop/product-card";
import type { ShopCard } from "@/lib/catalog";
import { inputClass } from "@/lib/styles";

export function ProductGrid({
  products,
  categories,
}: {
  products: ShopCard[];
  categories: string[];
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");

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
            placeholder="Search by name"
            className="min-h-12 w-full rounded-2xl border border-line bg-white px-4 text-base"
          />
        </div>
        <div>
          <label htmlFor="category-filter" className="mb-1.5 block text-sm font-medium">
            Category
          </label>
          <select
            id="category-filter"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className={inputClass}
          >
            <option value="All">All</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="mt-6 text-sm text-muted" aria-live="polite">
        {filtered.length} {filtered.length === 1 ? "product" : "products"}
      </p>

      {filtered.length === 0 ? (
        <p className="mt-6 text-muted">No products match that search.</p>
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
