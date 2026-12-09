import { BusinessForm } from "@/components/super/business-form";
import { createBusinessAction } from "@/lib/actions/businesses";

export default function NewBusinessPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-4xl">New shop</h1>
      <p className="mt-2 text-muted">This also creates the owner login for that shop.</p>
      <div className="mt-8">
        <BusinessForm
          action={createBusinessAction}
          submitLabel="Create shop"
          passwordHint="At least 8 characters. This is the password for the business login."
          values={{
            name: "",
            slug: "",
            whatsappNumber: "",
            tagline: "",
            place: "",
            instagramUrl: "",
            facebookUrl: "",
            tiktokUrl: "",
            isActive: true,
            ownerEmail: "",
          }}
        />
      </div>
    </div>
  );
}
