"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ActionState } from "@/lib/action-state";
import { requireSuperAdmin } from "@/lib/auth";
import {
  createBusinessWithOwner,
  setBusinessActive,
  updateBusinessRecord,
  upsertBusinessOwner,
} from "@/lib/businesses";
import { LEONE_SYMBOL } from "@/lib/money";
import { hashPassword } from "@/lib/passwords";
import { slugify } from "@/lib/slug";
import { businessSchema, fieldErrorsFromZod } from "@/lib/validators";

function refreshBusiness(slug: string) {
  revalidatePath("/");
  revalidatePath("/super");
  revalidatePath(`/s/${slug}`);
}

function uniqueFieldErrors(error: unknown): ActionState | null {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== "P2002") {
    return null;
  }
  const target = error.meta?.target;
  const text = Array.isArray(target) ? target.join(",") : String(target ?? "");
  if (text.includes("email")) {
    return { fieldErrors: { ownerEmail: "An account with this email already exists." } };
  }
  if (text.includes("slug")) {
    return { fieldErrors: { slug: "A shop with this link name already exists." } };
  }
  return { formError: "That value is already in use." };
}

function readBusinessForm(formData: FormData) {
  return businessSchema.safeParse({
    name: formData.get("name"),
    slug: slugify(String(formData.get("slug") ?? "")),
    whatsappNumber: formData.get("whatsappNumber"),
    tagline: formData.get("tagline"),
    place: formData.get("place"),
    instagramUrl: formData.get("instagramUrl"),
    facebookUrl: formData.get("facebookUrl"),
    tiktokUrl: formData.get("tiktokUrl"),
    ownerEmail: formData.get("ownerEmail"),
    ownerPassword: String(formData.get("ownerPassword") ?? ""),
  });
}

export async function createBusinessAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireSuperAdmin();
  const parsed = readBusinessForm(formData);
  if (!parsed.success) return { fieldErrors: fieldErrorsFromZod(parsed.error) };
  if (parsed.data.ownerPassword.length < 8) {
    return { fieldErrors: { ownerPassword: "Use at least 8 characters." } };
  }

  try {
    const business = await createBusinessWithOwner({
      name: parsed.data.name,
      slug: parsed.data.slug,
      whatsappNumber: parsed.data.whatsappNumber,
      currency: LEONE_SYMBOL,
      tagline: parsed.data.tagline,
      place: parsed.data.place,
      instagramUrl: parsed.data.instagramUrl,
      facebookUrl: parsed.data.facebookUrl,
      tiktokUrl: parsed.data.tiktokUrl,
      isActive: formData.get("isActive") === "on",
      ownerEmail: parsed.data.ownerEmail,
      ownerPasswordHash: await hashPassword(parsed.data.ownerPassword),
    });
    refreshBusiness(business.slug);
  } catch (error) {
    return uniqueFieldErrors(error) ?? { formError: "The shop could not be created." };
  }

  redirect("/super");
}

export async function updateBusinessAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireSuperAdmin();
  const id = String(formData.get("id") ?? "");
  const parsed = readBusinessForm(formData);
  if (!parsed.success) return { fieldErrors: fieldErrorsFromZod(parsed.error) };
  if (parsed.data.ownerPassword && parsed.data.ownerPassword.length < 8) {
    return { fieldErrors: { ownerPassword: "Use at least 8 characters." } };
  }

  try {
    const business = await updateBusinessRecord(id, {
      name: parsed.data.name,
      slug: parsed.data.slug,
      whatsappNumber: parsed.data.whatsappNumber,
      currency: LEONE_SYMBOL,
      tagline: parsed.data.tagline,
      place: parsed.data.place,
      instagramUrl: parsed.data.instagramUrl,
      facebookUrl: parsed.data.facebookUrl,
      tiktokUrl: parsed.data.tiktokUrl,
      isActive: formData.get("isActive") === "on",
    });
    await upsertBusinessOwner(
      business.id,
      parsed.data.ownerEmail,
      parsed.data.ownerPassword ? await hashPassword(parsed.data.ownerPassword) : null,
    );
    refreshBusiness(business.slug);
  } catch (error) {
    if (error instanceof Error && error.message === "PASSWORD_REQUIRED") {
      return { fieldErrors: { ownerPassword: "Set a password for the owner." } };
    }
    return uniqueFieldErrors(error) ?? { formError: "The shop could not be saved." };
  }

  redirect("/super");
}

export async function setBusinessActiveAction(formData: FormData) {
  await requireSuperAdmin();
  const business = await setBusinessActive(
    String(formData.get("id") ?? ""),
    formData.get("isActive") === "true",
  );
  refreshBusiness(business.slug);
}
