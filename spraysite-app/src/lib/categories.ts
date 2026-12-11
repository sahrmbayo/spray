import { prisma } from "@/lib/db";

export function listCategories() {
  return prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { products: true } } },
  });
}

export function listCategoryOptions() {
  return prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { id: true, name: true },
  });
}

export async function categoryNameTaken(name: string, exceptId?: string) {
  const existing = await prisma.category.findFirst({
    where: { name: { equals: name, mode: "insensitive" } },
    select: { id: true },
  });
  return Boolean(existing && existing.id !== exceptId);
}

export async function createCategory(name: string) {
  const sortOrder = await prisma.category.count();
  return prisma.category.create({ data: { name, sortOrder } });
}

export async function renameCategory(id: string, name: string) {
  return prisma.category.update({ where: { id }, data: { name } });
}

export async function deleteCategory(id: string) {
  const used = await prisma.product.count({ where: { categoryId: id } });
  if (used > 0) return { ok: false as const, reason: "used" as const };
  await prisma.category.delete({ where: { id } });
  return { ok: true as const };
}
