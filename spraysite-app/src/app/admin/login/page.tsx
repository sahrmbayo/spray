import { LoginForm } from "@/components/admin/login-form";
import { loginOwner } from "@/lib/actions/auth";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const { notice } = await searchParams;
  return (
    <LoginForm
      title="Shop admin"
      description="Sign in to add products, update prices, and change what the shop says."
      action={loginOwner}
      notice={notice}
    />
  );
}
