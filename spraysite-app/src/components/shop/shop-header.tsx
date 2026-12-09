import Image from "next/image";
import Link from "next/link";
import { WhatsAppButton } from "@/components/shop/whatsapp-button";
import { shopPath } from "@/lib/site";

export function ShopHeader({
  name,
  place,
  slug,
  logoUrl,
  contactHref,
}: {
  name: string;
  place: string;
  slug: string;
  logoUrl: string | null;
  contactHref: string;
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href={shopPath(slug)} className="flex min-w-0 items-center gap-3">
          {logoUrl ? (
            <Image
              src={logoUrl}
              alt=""
              width={44}
              height={44}
              className="h-11 w-11 rounded-full object-cover"
            />
          ) : null}
          <span className="min-w-0">
            <span className="block truncate font-serif text-xl tracking-tight">{name}</span>
            {place ? <span className="block truncate text-xs text-muted">{place}</span> : null}
          </span>
        </Link>
        <WhatsAppButton href={contactHref} compact>
          Contact
        </WhatsAppButton>
      </div>
    </header>
  );
}
