import { whatsappClass } from "@/lib/styles";

export function WhatsAppIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M20.5 3.5A11 11 0 0 0 2.1 17.8L1 23l5.3-1.1A11 11 0 0 0 12 23a11 11 0 0 0 8.5-19.5zM12 21a9 9 0 0 1-4.6-1.3l-.3-.2-3.2.8.8-3.1-.2-.3A9 9 0 1 1 12 21zm4.6-6.7c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.6.1l-.7.9c-.1.2-.3.2-.5.1-1.5-.7-2.5-1.5-3.3-3-.1-.2 0-.4.1-.5l.5-.6.2-.4c.1-.2 0-.4 0-.5L9.8 8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.4-.3.3-1 1-1 2.4s1 2.7 1.2 2.9c.1.2 2 3.1 4.9 4.2 1.8.7 2.2.8 3 .6.5-.1 1.4-.6 1.6-1.2.2-.5.2-1 .1-1.1-.1-.2-.2-.2-.4-.3z" />
    </svg>
  );
}

export function WhatsAppButton({
  href,
  children,
  compact = false,
}: {
  href: string;
  children: React.ReactNode;
  compact?: boolean;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`${whatsappClass} ${compact ? "min-h-11 px-4" : "w-full"}`}
    >
      <WhatsAppIcon />
      {children}
    </a>
  );
}
