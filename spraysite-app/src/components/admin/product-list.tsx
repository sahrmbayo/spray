import Image from "next/image";
import Link from "next/link";
import { DeleteProductButton } from "@/components/admin/delete-product-button";
import { deleteProduct, toggleProductFlag } from "@/lib/actions/products";
import { formatPrice } from "@/lib/money";
import { productPath } from "@/lib/site";
import { quietButton } from "@/lib/styles";

type ListedProduct = {
  id: string;
  name: string;
  slug: string;
  price: number;
  imageUrl: string | null;
  inStock: boolean;
  isVisible: boolean;
  featured: boolean;
  bestSeller: boolean;
};

function FlagButton({
  productId,
  flag,
  on,
  onLabel,
  offLabel,
}: {
  productId: string;
  flag: "inStock" | "isVisible" | "featured" | "bestSeller";
  on: boolean;
  onLabel: string;
  offLabel: string;
}) {
  return (
    <form action={toggleProductFlag}>
      <input type="hidden" name="id" value={productId} />
      <input type="hidden" name="flag" value={flag} />
      <input type="hidden" name="value" value={on ? "false" : "true"} />
      <button
        type="submit"
        aria-pressed={on}
        className={`${quietButton} ${on ? "border-accent bg-accent-soft" : ""}`}
      >
        {on ? onLabel : offLabel}
      </button>
    </form>
  );
}

function ProductControls({
  product,
  businessSlug,
}: {
  product: ListedProduct;
  businessSlug: string;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <FlagButton
        productId={product.id}
        flag="inStock"
        on={product.inStock}
        onLabel="In stock"
        offLabel="Out of stock"
      />
      <FlagButton
        productId={product.id}
        flag="isVisible"
        on={product.isVisible}
        onLabel="Visible"
        offLabel="Hidden"
      />
      <FlagButton
        productId={product.id}
        flag="featured"
        on={product.featured}
        onLabel="Popular"
        offLabel="Not popular"
      />
      <FlagButton
        productId={product.id}
        flag="bestSeller"
        on={product.bestSeller}
        onLabel="Best seller"
        offLabel="Not a best seller"
      />
      <Link href={productPath(businessSlug, product.slug)} className={quietButton}>
        View
      </Link>
      <Link href={`/admin/products/${product.id}/edit`} className={quietButton}>
        Edit
      </Link>
      <DeleteProductButton action={deleteProduct} productId={product.id} />
    </div>
  );
}

export function ProductList({
  products,
  currency,
  businessSlug,
}: {
  products: ListedProduct[];
  currency: string;
  businessSlug: string;
}) {
  if (products.length === 0) {
    return (
      <p className="rounded-3xl border border-dashed border-line px-6 py-16 text-center text-muted">
        No products yet. Add the first product to fill the shop.
      </p>
    );
  }

  return (
    <>
      <ul className="grid gap-4 md:hidden">
        {products.map((product) => (
          <li key={product.id} className="rounded-3xl border border-line bg-white p-4">
            <div className="flex gap-3">
              <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-2xl bg-accent-soft">
                {product.imageUrl ? (
                  <Image src={product.imageUrl} alt="" fill className="object-cover" sizes="64px" />
                ) : null}
              </div>
              <div>
                <h2 className="text-2xl">
                  <Link href={productPath(businessSlug, product.slug)} className="underline-offset-4 hover:underline">
                    {product.name}
                  </Link>
                </h2>
                <p className="text-sm text-muted">{formatPrice(product.price, currency)}</p>
              </div>
            </div>
            <div className="mt-4">
              <ProductControls product={product} businessSlug={businessSlug} />
            </div>
          </li>
        ))}
      </ul>

      <div className="hidden overflow-x-auto rounded-3xl border border-line bg-white md:block">
        <table className="w-full min-w-[760px] text-left text-sm">
          <caption className="sr-only">Products</caption>
          <thead className="border-b border-line text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Product</th>
              <th className="px-4 py-3 font-medium">Price</th>
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id} className="border-b border-line last:border-0">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="relative h-14 w-11 overflow-hidden rounded-xl bg-accent-soft">
                      {product.imageUrl ? (
                        <Image src={product.imageUrl} alt="" fill className="object-cover" sizes="44px" />
                      ) : null}
                    </div>
                    <Link
                      href={productPath(businessSlug, product.slug)}
                      className="font-medium underline-offset-4 hover:underline"
                    >
                      {product.name}
                    </Link>
                  </div>
                </td>
                <td className="px-4 py-3">{formatPrice(product.price, currency)}</td>
                <td className="px-4 py-3">
                  <ProductControls product={product} businessSlug={businessSlug} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
