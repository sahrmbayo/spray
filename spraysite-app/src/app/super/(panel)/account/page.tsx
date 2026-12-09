import { AccountForm } from "@/components/super/account-form";
import { updateSuperAdminAccount } from "@/lib/actions/auth";
import { requireSuperAdmin } from "@/lib/auth";

export default async function SuperAccountPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const { user } = await requireSuperAdmin();
  const { saved } = await searchParams;

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-4xl">Account</h1>
      <p className="mt-2 text-muted">
        This email and password are for you, the platform admin. Each shop has its own login on the shop edit page.
      </p>
      <div className="mt-8">
        <AccountForm action={updateSuperAdminAccount} email={user.email} saved={saved === "1"} />
      </div>
    </div>
  );
}
