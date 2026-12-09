import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { requireOwner } from "@/lib/auth";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Shop admin",
};

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  const { business } = await requireOwner();
  return (
    <AdminShell businessName={business.name} businessSlug={business.slug}>
      {children}
    </AdminShell>
  );
}
