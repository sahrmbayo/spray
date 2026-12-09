import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";
import { absoluteUrl, getHomeBusinessSlug, productPath } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const homeSlug = getHomeBusinessSlug();
  const businesses = await prisma.business.findMany({
    where: { isActive: true },
    include: {
      products: {
        where: { isVisible: true },
        select: { slug: true, updatedAt: true },
      },
    },
  });

  const entries: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), changeFrequency: "daily", priority: 1 },
  ];

  for (const business of businesses) {
    if (business.slug !== homeSlug) {
      entries.push({
        url: absoluteUrl(`/s/${business.slug}`),
        lastModified: business.updatedAt,
        changeFrequency: "daily",
        priority: 0.8,
      });
    }
    for (const product of business.products) {
      entries.push({
        url: absoluteUrl(productPath(business.slug, product.slug)),
        lastModified: product.updatedAt,
        changeFrequency: "weekly",
        priority: 0.7,
      });
    }
  }

  return entries;
}
