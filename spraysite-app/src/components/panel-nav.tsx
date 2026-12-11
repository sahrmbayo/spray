"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type NavLink = { href: string; label: string };

const linkClass = "inline-flex min-h-11 items-center rounded-full px-3 text-sm";

export function PanelNav({
  brandHref,
  brandLabel,
  links,
  logoutAction,
  label,
  menuId,
}: {
  brandHref: string;
  brandLabel: string;
  links: NavLink[];
  logoutAction: () => Promise<void>;
  label: string;
  menuId: string;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-paper/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center gap-2 px-4 py-3">
        <Link
          href={brandHref}
          className="min-w-0 flex-1 truncate font-serif text-xl md:mr-2 md:flex-none md:max-w-xs"
        >
          {brandLabel}
        </Link>
        <nav className="hidden min-w-0 flex-1 gap-1 md:flex" aria-label={label}>
          {links.map((link) => (
            <Link key={link.href} href={link.href} className={linkClass}>
              {link.label}
            </Link>
          ))}
        </nav>
        <form action={logoutAction} className="hidden md:block">
          <button type="submit" className={linkClass}>
            Log out
          </button>
        </form>
        <button
          type="button"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line bg-white md:hidden"
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen((current) => !current)}
        >
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          <MenuIcon open={open} />
        </button>
      </div>
      {open ? (
        <nav
          id={menuId}
          aria-label={label}
          className="mx-auto flex max-w-5xl flex-col border-t border-line px-4 py-2 md:hidden"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="flex min-h-11 items-center rounded-2xl px-3 text-sm"
              onClick={() => setOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <form action={logoutAction}>
            <button type="submit" className="flex min-h-11 w-full items-center rounded-2xl px-3 text-sm">
              Log out
            </button>
          </form>
        </nav>
      ) : null}
    </header>
  );
}

function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
      {open ? (
        <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
      ) : (
        <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
      )}
    </svg>
  );
}
