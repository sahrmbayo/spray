import Link from "next/link";
import { logoutOwner } from "@/lib/actions/auth";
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
  const linkClass = "inline-flex min-h-11 items-center rounded-full px-3 text-sm";
  return (
    <div className="min-h-full">
      <header className="sticky top-0 z-20 border-b border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-2 px-4 py-3">
          <Link href="/admin" className="mr-2 font-serif text-xl">
            {businessName}
          </Link>
          <nav className="flex flex-1 flex-wrap gap-1" aria-label="Admin">
            <Link href="/admin" className={linkClass}>
              Products
            </Link>
            <Link href="/admin/settings" className={linkClass}>
              Shop settings
            </Link>
            <Link href="/admin/account" className={linkClass}>
              Password
            </Link>
            <Link href={shopPath(businessSlug)} className={linkClass}>
              View shop
            </Link>
          </nav>
          <form action={logoutOwner}>
            <button type="submit" className={linkClass}>
              Log out
            </button>
          </form>
        </div>
      </header>
      <div className="mx-auto max-w-5xl px-4 py-6">{children}</div>
    </div>
  );
}
