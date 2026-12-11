import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductJsonLd } from "@/components/shop/product-json-ld";
import { ShopFooter } from "@/components/shop/shop-footer";
import { ShopHeader } from "@/components/shop/shop-header";
import { WhatsAppButton } from "@/components/shop/whatsapp-button";
import { getPublicBusiness } from "@/lib/businesses";
import { formatPrice } from "@/lib/money";
import { getPublicProduct } from "@/lib/products";
import { absoluteUrl, productPath, shopPath } from "@/lib/site";
import {
  buildWhatsAppLink,
  generalContactMessage,
  productOrderMessage,
} from "@/lib/whatsapp";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ businessSlug: string; productSlug: string }>;
}): Promise<Metadata> {
  const { businessSlug, productSlug } = await params;
  const business = await getPublicBusiness(businessSlug);
  if (!business) return { title: "Product" };
  const product = await getPublicProduct(business.id, productSlug);
  if (!product) return { title: "Product" };

  const title = `${product.name} (${product.size})`;
  const description = product.description.slice(0, 160);
  const url = productPath(business.slug, product.slug);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: business.name,
      type: "website",
      images: product.imageUrl ? [{ url: product.imageUrl, alt: product.name }] : undefined,
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ businessSlug: string; productSlug: string }>;
}) {
  const { businessSlug, productSlug } = await params;
  const business = await getPublicBusiness(businessSlug);
  if (!business) notFound();
  const product = await getPublicProduct(business.id, productSlug);
  if (!product) notFound();

  const priceLabel = formatPrice(product.price, business.currency);
  const href = productPath(business.slug, product.slug);
  const contactHref = buildWhatsAppLink(business.whatsappNumber, generalContactMessage(business.name));
  const orderHref = buildWhatsAppLink(
    business.whatsappNumber,
    productOrderMessage({
      businessName: business.name,
      productName: product.name,
      size: product.size,
      priceLabel,
      productUrl: absoluteUrl(href),
    }),
  );

  return (
    <div className="min-h-full">
      <ShopHeader
        name={business.name}
        place={business.place}
        slug={business.slug}
        logoUrl={business.logoUrl}
        contactHref={contactHref}
      />
      <main className="mx-auto grid max-w-6xl gap-10 px-4 py-10 md:grid-cols-2 md:py-16">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-accent-soft">
          {product.imageUrl ? (
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          ) : null}
        </div>
        <div className="flex flex-col">
          <Link href={shopPath(business.slug)} className="text-sm text-muted underline-offset-4 hover:underline">
            Back to {business.name}
          </Link>
          <p className="mt-6 text-xs uppercase tracking-[0.18em] text-muted">{product.category.name}</p>
          {product.bestSeller || product.featured ? (
            <p className="mt-3 text-sm font-medium">
              {product.bestSeller ? "Best seller" : "Most popular"}
            </p>
          ) : null}
          <h1 className="mt-2 text-4xl sm:text-5xl">{product.name}</h1>
          <p className="mt-3 text-lg text-muted">{product.size}</p>
          <p className="mt-6 text-2xl">{priceLabel}</p>
          {product.inStock ? null : (
            <p className="mt-3 text-sm font-medium">Out of stock</p>
          )}
          <p className="mt-6 whitespace-pre-wrap leading-relaxed">{product.description}</p>
          {product.scentNotes ? (
            <div className="mt-6">
              <h2 className="text-lg">Scent notes</h2>
              <p className="mt-2 text-muted">{product.scentNotes}</p>
            </div>
          ) : null}
          <div className="mt-8 max-w-sm">
            <WhatsAppButton href={orderHref}>
              {product.inStock ? "Order on WhatsApp" : "Ask about restock"}
            </WhatsAppButton>
          </div>
        </div>
      </main>
      <ProductJsonLd
        name={product.name}
        description={product.description}
        imageUrl={product.imageUrl}
        brand={business.name}
        sku={product.slug}
        url={absoluteUrl(href)}
        price={product.price}
        currencySymbol={business.currency}
        inStock={product.inStock}
      />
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
