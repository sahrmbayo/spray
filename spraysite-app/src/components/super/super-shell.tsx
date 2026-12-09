import Link from "next/link";
import { logoutSuper } from "@/lib/actions/auth";

export function SuperShell({ children }: { children: React.ReactNode }) {
  const linkClass = "inline-flex min-h-11 items-center rounded-full px-3 text-sm";
  return (
    <div className="min-h-full">
      <header className="sticky top-0 z-20 border-b border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center gap-2 px-4 py-3">
          <Link href="/super" className="mr-2 font-serif text-xl">
            Platform
          </Link>
          <nav className="flex flex-1" aria-label="Platform">
            <Link href="/super" className={linkClass}>
              Shops
            </Link>
            <Link href="/super/account" className={linkClass}>
              Account
            </Link>
          </nav>
          <form action={logoutSuper}>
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
