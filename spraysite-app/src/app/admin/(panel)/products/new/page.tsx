import { ProductForm } from "@/components/admin/product-form";
import { saveProduct } from "@/lib/actions/products";
import { requireOwner } from "@/lib/auth";
import { listCategoryOptions } from "@/lib/categories";

export default async function NewProductPage() {
  const { business } = await requireOwner();
  const categories = await listCategoryOptions();
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-4xl">New product</h1>
      <p className="mt-2 text-muted">Add a product, then it can appear on the shop.</p>
      <div className="mt-8">
        <ProductForm
          action={saveProduct}
          currency={business.currency}
          submitLabel="Create product"
          categories={categories}
          businessSlug={business.slug}
          values={{
            name: "",
            slug: "",
            description: "",
            price: "",
            size: "",
            categoryId: categories[0]?.id ?? "",
            scentNotes: "",
            sortOrder: "0",
            inStock: true,
            isVisible: true,
            featured: false,
            bestSeller: false,
            imageUrl: null,
          }}
        />
      </div>
    </div>
  );
}
