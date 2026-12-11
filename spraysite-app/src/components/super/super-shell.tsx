import { logoutSuper } from "@/lib/actions/auth";
import { PanelNav } from "@/components/panel-nav";

export function SuperShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-full">
      <PanelNav
        brandHref="/super"
        brandLabel="Platform"
        label="Platform"
        menuId="platform-menu"
        logoutAction={logoutSuper}
        links={[
          { href: "/super", label: "Shops" },
          { href: "/super/categories", label: "Categories" },
          { href: "/super/account", label: "Account" },
        ]}
      />
      <div className="mx-auto max-w-5xl px-4 py-6">{children}</div>
    </div>
  );
}
