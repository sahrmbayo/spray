import { notFound } from "next/navigation";
import { BusinessForm } from "@/components/super/business-form";
import { updateBusinessAction } from "@/lib/actions/businesses";
import { getBusinessForAdmin } from "@/lib/businesses";

export default async function EditBusinessPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const business = await getBusinessForAdmin(id);
  if (!business) notFound();
  const owner = business.users[0];

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-4xl">Edit shop</h1>
      <p className="mt-2 text-muted">
        {business.name}. The business email and password are how this shop signs in.
      </p>
      <div className="mt-8">
        <BusinessForm
          action={updateBusinessAction}
          submitLabel="Save shop"
          passwordHint="Leave blank to keep the current password. A new password needs at least 8 characters."
          values={{
            id: business.id,
            name: business.name,
            slug: business.slug,
            whatsappNumber: business.whatsappNumber,
            tagline: business.tagline,
            place: business.place,
            instagramUrl: business.instagramUrl ?? "",
            facebookUrl: business.facebookUrl ?? "",
            tiktokUrl: business.tiktokUrl ?? "",
            isActive: business.isActive,
            ownerEmail: owner?.email ?? "",
          }}
        />
      </div>
    </div>
  );
}
