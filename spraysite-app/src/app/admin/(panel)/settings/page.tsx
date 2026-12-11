import Link from "next/link";
import { SettingsForm } from "@/components/admin/settings-form";
import { requireOwner } from "@/lib/auth";
import { LEONE_LABEL, LEONE_SYMBOL } from "@/lib/money";
import { getSettingsMap, SETTING_ANNOUNCEMENT, SETTING_HERO } from "@/lib/settings";
import { shopPath } from "@/lib/site";

export default async function SettingsPage() {
  const { business } = await requireOwner();
  const settings = await getSettingsMap(business.id);

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-4xl">Shop settings</h1>
      <p className="mt-2 text-muted">
        Set the shop name, place, WhatsApp number, and social links customers see.
      </p>
      <dl className="mt-6 grid gap-2 rounded-3xl border border-line bg-white px-4 py-4 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-muted">Link</dt>
          <dd>
            <Link href={shopPath(business.slug)} className="underline underline-offset-4">
              Open shop
            </Link>
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted">Currency</dt>
          <dd>
            {LEONE_LABEL} ({LEONE_SYMBOL})
          </dd>
        </div>
      </dl>
      <p className="mt-3 text-sm text-muted">
        Prices are shown in the new leone. The shop link stays fixed so messages you already shared keep working.
      </p>
      <div className="mt-8">
        <SettingsForm
          values={{
            name: business.name,
            tagline: business.tagline,
            place: business.place,
            whatsappNumber: business.whatsappNumber,
            instagramUrl: business.instagramUrl ?? "",
            facebookUrl: business.facebookUrl ?? "",
            tiktokUrl: business.tiktokUrl ?? "",
            heroHeadline: settings[SETTING_HERO] ?? business.name,
            announcement: settings[SETTING_ANNOUNCEMENT] ?? "",
            logoUrl: business.logoUrl,
          }}
        />
      </div>
    </div>
  );
}
