import type { ReactElement } from "react";
import { WhatsAppButton } from "@/components/shop/whatsapp-button";

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="3.6" />
      <circle cx="17.2" cy="6.8" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="currentColor">
      <path d="M14.5 8.5V6.8c0-.7.5-1.3 1.3-1.3H17V3h-2.2C12.4 3 11 4.5 11 6.6v1.9H9v2.7h2V21h3.2v-9.8h2.2l.4-2.7h-2.6z" />
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="currentColor">
      <path d="M14.2 3h2.4c.2 1.7 1.2 3.2 2.7 4.1 1 .6 2.1.9 3.2.9v2.5c-1.6 0-3.1-.5-4.4-1.4v6.3c0 3.4-2.7 6.1-6.1 6.1S6 18.8 6 15.4s2.7-6.1 6.1-6.1c.3 0 .7 0 1 .1v2.6c-.3-.1-.7-.2-1-.2-1.9 0-3.5 1.6-3.5 3.5s1.6 3.5 3.5 3.5 3.5-1.6 3.5-3.5V3z" />
    </svg>
  );
}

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
    { label: "Instagram", href: instagramUrl, icon: <InstagramIcon /> },
    { label: "Facebook", href: facebookUrl, icon: <FacebookIcon /> },
    { label: "TikTok", href: tiktokUrl, icon: <TikTokIcon /> },
  ].filter((item): item is { label: string; href: string; icon: ReactElement } => Boolean(item.href));

  return (
    <footer className="mt-20 border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-12 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-serif text-2xl">{name}</p>
          <p className="mt-2 text-sm text-muted">Browse the shop and order on WhatsApp.</p>
        </div>
        <div className="flex flex-col items-start gap-4">
          {socials.length > 0 ? (
            <ul className="flex flex-wrap gap-2">
              {socials.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.label}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white text-ink"
                  >
                    {item.icon}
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
