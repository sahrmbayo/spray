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

export async function generateMetadata(): Promise<Metadata> {
  const slug = getHomeBusinessSlug();
  const shop = slug ? await loadPublicShop(slug) : null;
  if (!shop) return { title: "Shop" };
  return shopMetadata(shop, "/");
}

export default async function HomePage() {
  const slug = getHomeBusinessSlug();
  if (!slug) {
    return (
      <main className="mx-auto flex min-h-full max-w-lg flex-col justify-center gap-4 px-6 py-24">
        <h1 className="text-4xl">The home shop is not configured.</h1>
        <p className="text-muted">
          Set HOME_BUSINESS_SLUG in the environment, then seed the database. The shop name and
          WhatsApp number come from the database after that.
        </p>
      </main>
    );
  }

  const shop = await loadPublicShop(slug);
  if (!shop) notFound();
  return <ShopHome shop={shop} />;
}
