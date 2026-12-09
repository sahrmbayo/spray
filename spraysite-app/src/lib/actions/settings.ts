"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ActionState } from "@/lib/action-state";
import { requireOwner } from "@/lib/auth";
import { updateOwnedShopProfile } from "@/lib/businesses";
import { readFormImage } from "@/lib/images";
import { getSettingsMap, saveOwnedSettings, SETTING_LOGO_PUBLIC_ID } from "@/lib/settings";
import { getImageStorage, uploadImageForBusiness } from "@/lib/storage";
import { fieldErrorsFromZod, shopSettingsSchema } from "@/lib/validators";

export async function saveShopSettings(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { business } = await requireOwner();
  const clientBusinessId = String(formData.get("businessId") ?? "");
  const parsed = shopSettingsSchema.safeParse({
    name: formData.get("name"),
    tagline: formData.get("tagline"),
    place: formData.get("place"),
    whatsappNumber: formData.get("whatsappNumber"),
    instagramUrl: formData.get("instagramUrl"),
    facebookUrl: formData.get("facebookUrl"),
    tiktokUrl: formData.get("tiktokUrl"),
    heroHeadline: formData.get("heroHeadline"),
    announcement: formData.get("announcement"),
  });

  if (!parsed.success) {
    return { fieldErrors: fieldErrorsFromZod(parsed.error) };
  }

  const image = await readFormImage(formData.get("logo"));
  if (!image.ok) {
    return { fieldErrors: { logo: image.error } };
  }

  let logoUrl: string | undefined;
  let logoPublicId: string | undefined;
  if (image.file) {
    try {
      const stored = await uploadImageForBusiness({
        sessionBusinessId: business.id,
        clientBusinessId,
        file: image.file,
      });
      logoUrl = stored.url;
      logoPublicId = stored.publicId;
    } catch {
      return {
        formError: "The logo could not be uploaded. Check the Cloudinary settings and try again.",
      };
    }
  }

  const previous = await getSettingsMap(business.id);
  await updateOwnedShopProfile(
    business.id,
    {
      name: parsed.data.name,
      tagline: parsed.data.tagline,
      place: parsed.data.place,
      whatsappNumber: parsed.data.whatsappNumber,
      instagramUrl: parsed.data.instagramUrl,
      facebookUrl: parsed.data.facebookUrl,
      tiktokUrl: parsed.data.tiktokUrl,
      ...(logoUrl ? { logoUrl } : {}),
    },
    clientBusinessId,
  );
  await saveOwnedSettings(
    business.id,
    {
      heroHeadline: parsed.data.heroHeadline,
      announcement: parsed.data.announcement,
      ...(logoPublicId ? { logoPublicId } : {}),
    },
    clientBusinessId,
  );

  if (logoPublicId && previous[SETTING_LOGO_PUBLIC_ID]) {
    const storage = await getImageStorage();
    await storage.delete(previous[SETTING_LOGO_PUBLIC_ID]).catch(() => undefined);
  }

  revalidatePath("/");
  revalidatePath("/admin/settings");
  revalidatePath(`/s/${business.slug}`);
  redirect("/admin/settings");
}
