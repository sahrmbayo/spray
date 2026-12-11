import { logoutOwner } from "@/lib/actions/auth";
import { PanelNav } from "@/components/panel-nav";
import { shopPath } from "@/lib/site";

export function AdminShell({
  businessName,
  businessSlug,
  children,
}: {
  businessName: string;
  businessSlug: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-full">
      <PanelNav
        brandHref="/admin"
        brandLabel={businessName}
        label="Admin"
        menuId="admin-menu"
        logoutAction={logoutOwner}
        links={[
          { href: "/admin", label: "Products" },
          { href: "/admin/settings", label: "Shop settings" },
          { href: "/admin/account", label: "Password" },
          { href: shopPath(businessSlug), label: "View shop" },
        ]}
      />
      <div className="mx-auto max-w-5xl px-4 py-6">{children}</div>
    </div>
  );
}
