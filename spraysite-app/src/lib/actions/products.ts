"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ActionState } from "@/lib/action-state";
import { requireOwner } from "@/lib/auth";
import { isUniqueViolation, prisma } from "@/lib/db";
import { NotFoundError } from "@/lib/errors";
import { readFormImage } from "@/lib/images";
import { parseMajorPrice } from "@/lib/money";
import {
  createOwnedProduct,
  deleteOwnedProduct,
  getOwnedProduct,
  setOwnedProductFlag,
  updateOwnedProduct,
  type ProductFlag,
  type ProductInput,
} from "@/lib/products";
import { slugify } from "@/lib/slug";
import { getImageStorage, uploadImageForBusiness } from "@/lib/storage";
import { fieldErrorsFromZod, productFieldsSchema } from "@/lib/validators";

function refreshShop(businessSlug: string, productSlug?: string) {
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath(`/s/${businessSlug}`);
  if (productSlug) {
    revalidatePath(`/s/${businessSlug}/products/${productSlug}`);
  }
}

function isFlag(value: string): value is ProductFlag {
  return value === "inStock" || value === "isVisible" || value === "featured" || value === "bestSeller";
}

export async function saveProduct(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { business } = await requireOwner();
  const businessId = business.id;
  const clientBusinessId = String(formData.get("businessId") ?? "");
  const parsed = productFieldsSchema.safeParse({
    name: formData.get("name"),
    slug: slugify(String(formData.get("slug") ?? "")),
    description: formData.get("description"),
    price: formData.get("price"),
    size: formData.get("size"),
    categoryId: formData.get("categoryId"),
    scentNotes: formData.get("scentNotes"),
    sortOrder: String(formData.get("sortOrder") ?? "0"),
  });

  if (!parsed.success) {
    return { fieldErrors: fieldErrorsFromZod(parsed.error) };
  }

  const price = parseMajorPrice(parsed.data.price);
  if (price === null) {
    return { fieldErrors: { price: "Enter a price like 45.00." } };
  }

  const category = await prisma.category.findUnique({
    where: { id: parsed.data.categoryId },
    select: { id: true },
  });
  if (!category) {
    return { fieldErrors: { categoryId: "Choose a category." } };
  }

  const productId = String(formData.get("id") ?? "");
  let existing: Awaited<ReturnType<typeof getOwnedProduct>> | null = null;
  if (productId) {
    try {
      existing = await getOwnedProduct(businessId, productId);
    } catch (error) {
      if (error instanceof NotFoundError) {
        return { formError: "That product could not be found." };
      }
      throw error;
    }
  }

  const image = await readFormImage(formData.get("image"));
  if (!image.ok) {
    return { fieldErrors: { image: image.error } };
  }
  if (!existing && !image.file) {
    return { fieldErrors: { image: "Add a photo." } };
  }

  let stored: { url: string; publicId: string } | null = null;
  if (image.file) {
    try {
      stored = await uploadImageForBusiness({
        sessionBusinessId: businessId,
        clientBusinessId,
        file: image.file,
      });
    } catch {
      return {
        formError:
          "The photo could not be uploaded. Check the Cloudinary settings and try again.",
      };
    }
  }

  const data: ProductInput = {
    name: parsed.data.name,
    slug: parsed.data.slug,
    description: parsed.data.description,
    price,
    size: parsed.data.size,
    categoryId: parsed.data.categoryId,
    scentNotes: parsed.data.scentNotes,
    sortOrder: parsed.data.sortOrder,
    inStock: formData.get("inStock") === "on",
    isVisible: formData.get("isVisible") === "on",
    featured: formData.get("featured") === "on",
    bestSeller: formData.get("bestSeller") === "on",
    imageUrl: stored?.url ?? existing?.imageUrl ?? null,
    imagePublicId: stored?.publicId ?? existing?.imagePublicId ?? null,
  };

  try {
    if (existing) {
      await updateOwnedProduct(businessId, existing.id, data, clientBusinessId);
    } else {
      await createOwnedProduct(businessId, data, clientBusinessId);
    }
  } catch (error) {
    if (stored) {
      const storage = await getImageStorage();
      await storage.delete(stored.publicId).catch(() => undefined);
    }
    if (isUniqueViolation(error)) {
      return { fieldErrors: { slug: "A product with this link name already exists." } };
    }
    return { formError: "The product could not be saved." };
  }

  if (stored && existing?.imagePublicId && existing.imagePublicId !== stored.publicId) {
    const storage = await getImageStorage();
    await storage.delete(existing.imagePublicId).catch(() => undefined);
  }

  refreshShop(business.slug, existing?.slug);
  refreshShop(business.slug, data.slug);
  redirect("/admin");
}

export async function toggleProductFlag(formData: FormData) {
  const { business } = await requireOwner();
  const flag = String(formData.get("flag") ?? "");
  if (!isFlag(flag)) redirect("/admin");

  try {
    await setOwnedProductFlag(
      business.id,
      String(formData.get("id") ?? ""),
      flag,
      formData.get("value") === "true",
    );
  } catch (error) {
    if (!(error instanceof NotFoundError)) throw error;
  }

  refreshShop(business.slug);
}

export async function deleteProduct(formData: FormData) {
  const { business } = await requireOwner();
  try {
    const product = await deleteOwnedProduct(business.id, String(formData.get("id") ?? ""));
    if (product.imagePublicId) {
      const storage = await getImageStorage();
      await storage.delete(product.imagePublicId).catch(() => undefined);
    }
    refreshShop(business.slug, product.slug);
  } catch (error) {
    if (!(error instanceof NotFoundError)) throw error;
  }
  redirect("/admin");
}
