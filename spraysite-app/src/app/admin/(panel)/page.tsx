import Link from "next/link";
import { ProductList } from "@/components/admin/product-list";
import { requireOwner } from "@/lib/auth";
import { listOwnedProducts } from "@/lib/products";
import { primaryButton } from "@/lib/styles";

export default async function AdminHomePage() {
  const { business } = await requireOwner();
  const products = await listOwnedProducts(business.id);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl">Products</h1>
          <p className="mt-2 text-muted">
            Change stock, visibility, most popular, and best sellers from here.
          </p>
        </div>
        <Link href="/admin/products/new" className={primaryButton}>
          Add product
        </Link>
      </div>
      <ProductList products={products} currency={business.currency} businessSlug={business.slug} />
    </div>
  );
}
