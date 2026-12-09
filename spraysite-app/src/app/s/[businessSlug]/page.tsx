import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ShopHome } from "@/components/shop/shop-home";
import { loadPublicShop, type PublicShop } from "@/lib/catalog";
import { getHomeBusinessSlug } from "@/lib/site";

function shopMetadata(shop: PublicShop, canonical: string): Metadata {
  const title = shop.business.name;
  const description =
    shop.business.tagline || shop.settings.heroHeadline || `${title} perfume and body sprays`;
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: title,
      type: "website",
    },
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ businessSlug: string }>;
}): Promise<Metadata> {
  const { businessSlug } = await params;
  const shop = await loadPublicShop(businessSlug);
  if (!shop) return { title: "Shop" };
  const canonical = shop.business.slug === getHomeBusinessSlug() ? "/" : `/s/${shop.business.slug}`;
  return shopMetadata(shop, canonical);
}

export default async function BusinessShopPage({
  params,
}: {
  params: Promise<{ businessSlug: string }>;
}) {
  const { businessSlug } = await params;
  const shop = await loadPublicShop(businessSlug);
  if (!shop) notFound();
  return <ShopHome shop={shop} />;
}
