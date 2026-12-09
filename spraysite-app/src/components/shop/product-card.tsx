import Image from "next/image";
import Link from "next/link";
import { WhatsAppButton } from "@/components/shop/whatsapp-button";
import type { ShopCard } from "@/lib/catalog";

export function ProductCard({ product, priority = false }: { product: ShopCard; priority?: boolean }) {
  const badge = !product.inStock
    ? "Out of stock"
    : product.bestSeller
      ? "Best seller"
      : product.featured
        ? "Popular"
        : null;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-card">
      <Link href={product.href} className="relative block aspect-[4/5] bg-accent-soft">
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 70vw, 25vw"
            className="object-cover"
            priority={priority}
          />
        ) : (
          <span className="flex h-full items-center justify-center font-serif text-4xl text-accent">
            {product.name.slice(0, 1)}
          </span>
        )}
        {badge ? (
          <span className="absolute left-3 top-3 rounded-full bg-ink px-2.5 py-1 text-xs font-medium text-paper">
            {badge}
          </span>
        ) : null}
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-3 sm:p-4">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-muted">{product.category}</p>
          <h3 className="mt-1 text-xl leading-tight">
            <Link href={product.href}>{product.name}</Link>
          </h3>
          <p className="mt-1 text-sm text-muted">{product.size}</p>
        </div>
        <p className="text-sm font-medium">{product.priceLabel}</p>
        <div className="mt-auto">
          <WhatsAppButton href={product.whatsappHref}>{product.orderLabel}</WhatsAppButton>
        </div>
      </div>
    </article>
  );
}
