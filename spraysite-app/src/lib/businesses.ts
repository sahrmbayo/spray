import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { LEONE_SYMBOL } from "@/lib/money";
import { SETTING_ANNOUNCEMENT, SETTING_HERO } from "@/lib/settings";

export type ShopProfileInput = {
  name: string;
  tagline: string;
  place: string;
  whatsappNumber: string;
  instagramUrl: string | null;
  facebookUrl: string | null;
  tiktokUrl: string | null;
  logoUrl?: string | null;
};

export type BusinessWriteInput = {
  name: string;
  slug: string;
  whatsappNumber: string;
  currency: string;
  tagline: string;
  place: string;
  instagramUrl: string | null;
  facebookUrl: string | null;
  tiktokUrl: string | null;
  isActive: boolean;
};

const ownerSelect = {
  where: { role: "OWNER" as const },
  orderBy: { createdAt: "asc" as const },
  take: 1,
};

export function getPublicBusiness(slug: string) {
  return prisma.business.findFirst({
    where: { slug, isActive: true },
  });
}

export function listBusinesses() {
  return prisma.business.findMany({
    orderBy: { createdAt: "desc" },
    include: { users: ownerSelect },
  });
}

export function getBusinessForAdmin(id: string) {
  return prisma.business.findUnique({
    where: { id },
    include: { users: ownerSelect },
  });
}

export async function updateOwnedShopProfile(
  sessionBusinessId: string,
  data: ShopProfileInput,
  clientBusinessId?: string | null,
) {
  void clientBusinessId;
  const update: Prisma.BusinessUpdateInput = {
    name: data.name,
    currency: LEONE_SYMBOL,
    tagline: data.tagline,
    place: data.place,
    whatsappNumber: data.whatsappNumber,
    instagramUrl: data.instagramUrl,
    facebookUrl: data.facebookUrl,
    tiktokUrl: data.tiktokUrl,
  };
  if (data.logoUrl !== undefined) update.logoUrl = data.logoUrl;
  return prisma.business.update({
    where: { id: sessionBusinessId },
    data: update,
  });
}

export async function createBusinessWithOwner(input: BusinessWriteInput & {
  ownerEmail: string;
  ownerPasswordHash: string;
}) {
  return prisma.$transaction(async (tx) => {
    const business = await tx.business.create({
      data: {
        name: input.name,
        slug: input.slug,
        whatsappNumber: input.whatsappNumber,
        currency: LEONE_SYMBOL,
        tagline: input.tagline,
        place: input.place,
        instagramUrl: input.instagramUrl,
        facebookUrl: input.facebookUrl,
        tiktokUrl: input.tiktokUrl,
        isActive: input.isActive,
      },
    });
    await tx.user.create({
      data: {
        email: input.ownerEmail,
        passwordHash: input.ownerPasswordHash,
        role: "OWNER",
        businessId: business.id,
      },
    });
    await tx.siteSetting.createMany({
      data: [
        { businessId: business.id, key: SETTING_HERO, value: input.name },
        { businessId: business.id, key: SETTING_ANNOUNCEMENT, value: "" },
      ],
    });
    return business;
  });
}

export function updateBusinessRecord(id: string, input: BusinessWriteInput) {
  return prisma.business.update({
    where: { id },
    data: input,
  });
}

export async function upsertBusinessOwner(
  businessId: string,
  email: string,
  passwordHash: string | null,
) {
  const existing = await prisma.user.findFirst({
    where: { businessId, role: "OWNER" },
    orderBy: { createdAt: "asc" },
  });

  if (!existing) {
    if (!passwordHash) {
      throw new Error("PASSWORD_REQUIRED");
    }
    return prisma.user.create({
      data: { email, passwordHash, role: "OWNER", businessId },
    });
  }

  return prisma.user.update({
    where: { id: existing.id },
    data: {
      email,
      ...(passwordHash ? { passwordHash } : {}),
    },
  });
}

export function setBusinessActive(id: string, isActive: boolean) {
  return prisma.business.update({
    where: { id },
    data: { isActive },
  });
}
