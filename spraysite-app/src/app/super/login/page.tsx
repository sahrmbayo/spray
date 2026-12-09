import { LoginForm } from "@/components/admin/login-form";
import { loginSuper } from "@/lib/actions/auth";

export default function SuperLoginPage() {
  return (
    <LoginForm
      title="Platform admin"
      description="Sign in to create shops and the login for each business."
      action={loginSuper}
    />
  );
}
