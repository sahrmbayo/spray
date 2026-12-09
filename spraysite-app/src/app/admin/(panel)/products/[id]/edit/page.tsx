import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/product-form";
import { saveProduct } from "@/lib/actions/products";
import { requireOwner } from "@/lib/auth";
import { NotFoundError } from "@/lib/errors";
import { minorToMajorInput } from "@/lib/money";
import { getOwnedProduct } from "@/lib/products";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { business } = await requireOwner();

  let product: Awaited<ReturnType<typeof getOwnedProduct>>;
  try {
    product = await getOwnedProduct(business.id, id);
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-4xl">Edit product</h1>
      <p className="mt-2 text-muted">{product.name}</p>
      <div className="mt-8">
        <ProductForm
          action={saveProduct}
          currency={business.currency}
          submitLabel="Save product"
          values={{
            id: product.id,
            name: product.name,
            slug: product.slug,
            description: product.description,
            price: minorToMajorInput(product.price),
            size: product.size,
            category: product.category,
            scentNotes: product.scentNotes ?? "",
            sortOrder: String(product.sortOrder),
            inStock: product.inStock,
            isVisible: product.isVisible,
            featured: product.featured,
            bestSeller: product.bestSeller,
            imageUrl: product.imageUrl,
          }}
        />
      </div>
    </div>
  );
}
