import { prisma } from "@/lib/db";
import { NotFoundError } from "@/lib/errors";

export type ProductInput = {
  name: string;
  slug: string;
  description: string;
  price: number;
  size: string;
  categoryId: string;
  scentNotes: string | null;
  imageUrl: string | null;
  imagePublicId: string | null;
  inStock: boolean;
  isVisible: boolean;
  featured: boolean;
  bestSeller: boolean;
  sortOrder: number;
};

export type ProductFlag = "inStock" | "isVisible" | "featured" | "bestSeller";

const withCategory = { category: true } as const;

function productData(data: ProductInput) {
  return {
    name: data.name,
    slug: data.slug,
    description: data.description,
    price: data.price,
    size: data.size,
    categoryId: data.categoryId,
    scentNotes: data.scentNotes,
    imageUrl: data.imageUrl,
    imagePublicId: data.imagePublicId,
    inStock: data.inStock,
    isVisible: data.isVisible,
    featured: data.featured,
    bestSeller: data.bestSeller,
    sortOrder: data.sortOrder,
  };
}

export async function listOwnedProducts(businessId: string) {
  return prisma.product.findMany({
    where: { businessId },
    include: withCategory,
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
}

export async function getPublicProducts(businessId: string) {
  return prisma.product.findMany({
    where: { businessId, isVisible: true },
    include: withCategory,
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
}

export async function getPublicProduct(businessId: string, slug: string) {
  return prisma.product.findFirst({
    where: { businessId, slug, isVisible: true },
    include: withCategory,
  });
}

export async function getOwnedProduct(businessId: string, productId: string) {
  const product = await prisma.product.findFirst({
    where: { id: productId, businessId },
    include: withCategory,
  });
  if (!product) throw new NotFoundError();
  return product;
}

export async function createOwnedProduct(
  sessionBusinessId: string,
  data: ProductInput,
  clientBusinessId?: string | null,
) {
  void clientBusinessId;
  return prisma.product.create({
    data: { ...productData(data), businessId: sessionBusinessId },
  });
}

export async function updateOwnedProduct(
  sessionBusinessId: string,
  productId: string,
  data: ProductInput,
  clientBusinessId?: string | null,
) {
  void clientBusinessId;
  const result = await prisma.product.updateMany({
    where: { id: productId, businessId: sessionBusinessId },
    data: productData(data),
  });
  if (result.count !== 1) throw new NotFoundError();
}

export async function setOwnedProductFlag(
  sessionBusinessId: string,
  productId: string,
  flag: ProductFlag,
  value: boolean,
) {
  const result = await prisma.product.updateMany({
    where: { id: productId, businessId: sessionBusinessId },
    data: { [flag]: value },
  });
  if (result.count !== 1) throw new NotFoundError();
}

export async function deleteOwnedProduct(sessionBusinessId: string, productId: string) {
  const product = await getOwnedProduct(sessionBusinessId, productId);
  const result = await prisma.product.deleteMany({
    where: { id: product.id, businessId: sessionBusinessId },
  });
  if (result.count !== 1) throw new NotFoundError();
  return product;
}
