import Link from "next/link";
import { primaryButton } from "@/lib/styles";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-full max-w-lg flex-col justify-center gap-4 px-6 py-24">
      <p className="text-xs uppercase tracking-[0.2em] text-muted">404</p>
      <h1 className="text-4xl">We could not find that page.</h1>
      <p className="leading-relaxed text-muted">
        The product may be hidden, or the shop may no longer be active.
      </p>
      <Link href="/" className={`${primaryButton} w-fit`}>
        Back to the shop
      </Link>
    </main>
  );
}
