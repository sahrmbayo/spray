import { PasswordForm } from "@/components/admin/password-form";
import { updateOwnerPassword } from "@/lib/actions/auth";

export default async function OwnerAccountPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const { saved } = await searchParams;

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-4xl">Password</h1>
      <p className="mt-2 text-muted">Change the password for this shop. Your email stays the same.</p>
      <div className="mt-8">
        <PasswordForm action={updateOwnerPassword} saved={saved === "1"} />
      </div>
    </div>
  );
}
