import { ProductForm } from "@/components/admin/product-form";
import { saveProduct } from "@/lib/actions/products";
import { requireOwner } from "@/lib/auth";

export default async function NewProductPage() {
  const { business } = await requireOwner();
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-4xl">New product</h1>
      <p className="mt-2 text-muted">Add a spray, then it can appear on the shop.</p>
      <div className="mt-8">
        <ProductForm
          action={saveProduct}
          currency={business.currency}
          submitLabel="Create product"
          values={{
            name: "",
            slug: "",
            description: "",
            price: "",
            size: "",
            category: "",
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
