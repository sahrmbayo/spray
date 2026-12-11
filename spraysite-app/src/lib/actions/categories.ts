"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireSuperAdmin } from "@/lib/auth";
import {
  categoryNameTaken,
  createCategory,
  deleteCategory,
  renameCategory,
} from "@/lib/categories";
import { categoryNameSchema } from "@/lib/validators";

function refreshCategories() {
  revalidatePath("/", "layout");
}

function readName(formData: FormData) {
  const parsed = categoryNameSchema.safeParse(formData.get("name"));
  return parsed.success ? parsed.data : null;
}

export async function createCategoryAction(formData: FormData) {
  await requireSuperAdmin();
  const name = readName(formData);
  if (!name) redirect("/super/categories?error=name");
  if (await categoryNameTaken(name)) redirect("/super/categories?error=taken");
  await createCategory(name);
  refreshCategories();
  redirect("/super/categories");
}

export async function renameCategoryAction(formData: FormData) {
  await requireSuperAdmin();
  const id = String(formData.get("id") ?? "");
  const name = readName(formData);
  if (!id || !name) redirect("/super/categories?error=name");
  if (await categoryNameTaken(name, id)) redirect("/super/categories?error=taken");
  try {
    await renameCategory(id, name);
  } catch {
    redirect("/super/categories?error=missing");
  }
  refreshCategories();
  redirect("/super/categories");
}

export async function deleteCategoryAction(formData: FormData) {
  await requireSuperAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) redirect("/super/categories?error=missing");
  try {
    const result = await deleteCategory(id);
    if (!result.ok) redirect("/super/categories?error=used");
  } catch {
    redirect("/super/categories?error=missing");
  }
  refreshCategories();
  redirect("/super/categories");
}
