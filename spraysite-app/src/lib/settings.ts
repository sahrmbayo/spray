import { prisma } from "@/lib/db";

export const SETTING_HERO = "heroHeadline";
export const SETTING_ANNOUNCEMENT = "announcement";
export const SETTING_LOGO_PUBLIC_ID = "logoPublicId";

export async function getSettingsMap(businessId: string) {
  const rows = await prisma.siteSetting.findMany({ where: { businessId } });
  const settings: Record<string, string> = {};
  for (const row of rows) settings[row.key] = row.value;
  return settings;
}

export async function saveOwnedSettings(
  sessionBusinessId: string,
  values: {
    heroHeadline: string;
    announcement: string;
    logoPublicId?: string | null;
  },
  clientBusinessId?: string | null,
) {
  void clientBusinessId;
  const entries = [
    { key: SETTING_HERO, value: values.heroHeadline },
    { key: SETTING_ANNOUNCEMENT, value: values.announcement },
  ];
  if (values.logoPublicId !== undefined) {
    entries.push({
      key: SETTING_LOGO_PUBLIC_ID,
      value: values.logoPublicId ?? "",
    });
  }

  await prisma.$transaction(
    entries.map((entry) =>
      prisma.siteSetting.upsert({
        where: {
          businessId_key: { businessId: sessionBusinessId, key: entry.key },
        },
        update: { value: entry.value },
        create: {
          businessId: sessionBusinessId,
          key: entry.key,
          value: entry.value,
        },
      }),
    ),
  );
}
