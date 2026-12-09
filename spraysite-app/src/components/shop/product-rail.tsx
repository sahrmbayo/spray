import { ProductCard } from "@/components/shop/product-card";
import type { ShopCard } from "@/lib/catalog";

export function ProductRail({
  id,
  title,
  description,
  products,
}: {
  id: string;
  title: string;
  description: string;
  products: ShopCard[];
}) {
  if (products.length === 0) return null;

  return (
    <section aria-labelledby={id} className="mx-auto max-w-6xl px-4 pb-10">
      <h2 id={id} className="text-3xl">
        {title}
      </h2>
      <p className="mt-2 max-w-xl text-muted">{description}</p>
      <ul className="mt-5 flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory">
        {products.map((product) => (
          <li key={product.id} className="w-[72%] shrink-0 snap-start sm:w-64">
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </section>
  );
}
