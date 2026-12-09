import { WhatsAppButton } from "@/components/shop/whatsapp-button";

export function ShopFooter({
  name,
  whatsappNumber,
  contactHref,
  instagramUrl,
  facebookUrl,
  tiktokUrl,
}: {
  name: string;
  whatsappNumber: string;
  contactHref: string;
  instagramUrl: string | null;
  facebookUrl: string | null;
  tiktokUrl: string | null;
}) {
  const socials = [
    { label: "Instagram", href: instagramUrl },
    { label: "Facebook", href: facebookUrl },
    { label: "TikTok", href: tiktokUrl },
  ].filter((item): item is { label: string; href: string } => Boolean(item.href));

  return (
    <footer className="mt-20 border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-12 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-serif text-2xl">{name}</p>
          <p className="mt-2 text-sm text-muted">Perfume and body sprays, ordered on WhatsApp.</p>
        </div>
        <div className="flex flex-col items-start gap-4">
          {socials.length > 0 ? (
            <ul className="flex flex-wrap gap-4 text-sm">
              {socials.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-line underline-offset-4"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
          <WhatsAppButton href={contactHref} compact>
            +{whatsappNumber}
          </WhatsAppButton>
        </div>
      </div>
    </footer>
  );
}
