import { ProductGrid } from "@/components/shop/product-grid";
import { ShareCollection } from "@/components/shop/share-collection";
import { ProductRail } from "@/components/shop/product-rail";
import { ShopFooter } from "@/components/shop/shop-footer";
import { ShopHeader } from "@/components/shop/shop-header";
import { pickShopHighlights, type PublicShop } from "@/lib/catalog";
import { SETTING_ANNOUNCEMENT, SETTING_HERO } from "@/lib/settings";
import { absoluteUrl, shopPath } from "@/lib/site";
import { primaryButton } from "@/lib/styles";

export function ShopHome({ shop }: { shop: PublicShop }) {
  const { business, settings, cards, contactHref } = shop;
  const headline = settings[SETTING_HERO] || business.name;
  const announcement = settings[SETTING_ANNOUNCEMENT]?.trim();
  const highlights = pickShopHighlights(cards);

  return (
    <div className="min-h-full">
      <a
        href="#products"
        className="absolute left-4 top-4 z-40 -translate-y-24 rounded-full bg-ink px-4 py-2 text-sm text-paper focus:translate-y-0"
      >
        Skip to products
      </a>
      <ShopHeader
        name={business.name}
        place={business.place}
        slug={business.slug}
        logoUrl={business.logoUrl}
        contactHref={contactHref}
      />
      {announcement ? (
        <p className="bg-accent-soft px-4 py-3 text-center text-sm" role="status">
          {announcement}
        </p>
      ) : null}
      <main>
        <section className="mx-auto max-w-3xl px-4 py-16 text-center sm:py-24">
          <p className="text-xs uppercase tracking-[0.22em] text-muted">Perfume and body spray</p>
          <h1 className="mt-4 text-4xl leading-tight sm:text-6xl">{headline}</h1>
          {business.tagline ? (
            <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-muted">{business.tagline}</p>
          ) : null}
          <a href="#products" className={`${primaryButton} mt-8`}>
            Shop the sprays
          </a>
        </section>
        <ProductRail
          id="new-arrivals"
          title="New arrivals"
          description="The latest sprays added to this shop."
          products={highlights.arrivals}
        />
        <ProductRail
          id="most-popular"
          title="Most popular"
          description="The scents this shop puts forward."
          products={highlights.popular}
        />
        <ProductRail
          id="best-selling"
          title="Best selling"
          description="The bottles the shop marks as its strongest sellers."
          products={highlights.bestSelling}
        />
        <section id="products" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-3xl">The collection</h2>
            <ShareCollection
              title={business.name}
              url={absoluteUrl(shopPath(business.slug))}
            />
          </div>
          <div className="mt-8">
            <ProductGrid products={cards} />
          </div>
        </section>
      </main>
      <ShopFooter
        name={business.name}
        whatsappNumber={business.whatsappNumber}
        contactHref={contactHref}
        instagramUrl={business.instagramUrl}
        facebookUrl={business.facebookUrl}
        tiktokUrl={business.tiktokUrl}
      />
    </div>
  );
}
