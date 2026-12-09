import type { Metadata } from "next";
import { SuperShell } from "@/components/super/super-shell";
import { requireSuperAdmin } from "@/lib/auth";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Platform admin",
};

export default async function SuperPanelLayout({ children }: { children: React.ReactNode }) {
  await requireSuperAdmin();
  return <SuperShell>{children}</SuperShell>;
}
