import { getPublicBusiness } from "@/lib/businesses";
import { formatPrice } from "@/lib/money";
import { getPublicProducts } from "@/lib/products";
import { getSettingsMap } from "@/lib/settings";
import { absoluteUrl, productPath } from "@/lib/site";
import {
  buildWhatsAppLink,
  generalContactMessage,
  productOrderMessage,
} from "@/lib/whatsapp";

export type ShopCard = {
  id: string;
  name: string;
  size: string;
  category: string;
  scentNotes: string | null;
  priceLabel: string;
  imageUrl: string | null;
  inStock: boolean;
  featured: boolean;
  bestSeller: boolean;
  createdAt: string;
  href: string;
  whatsappHref: string;
  orderLabel: string;
};

type CardSource = {
  id: string;
  name: string;
  slug: string;
  size: string;
  category: string;
  scentNotes: string | null;
  price: number;
  imageUrl: string | null;
  inStock: boolean;
  featured: boolean;
  bestSeller: boolean;
  createdAt: Date;
};

type CardBusiness = {
  name: string;
  slug: string;
  currency: string;
  whatsappNumber: string;
};

export function toShopCard(business: CardBusiness, product: CardSource): ShopCard {
  const priceLabel = formatPrice(product.price, business.currency);
  const href = productPath(business.slug, product.slug);
  return {
    id: product.id,
    name: product.name,
    size: product.size,
    category: product.category,
    scentNotes: product.scentNotes,
    priceLabel,
    imageUrl: product.imageUrl,
    inStock: product.inStock,
    featured: product.featured,
    bestSeller: product.bestSeller,
    createdAt: product.createdAt.toISOString(),
    href,
    whatsappHref: buildWhatsAppLink(
      business.whatsappNumber,
      productOrderMessage({
        businessName: business.name,
        productName: product.name,
        size: product.size,
        priceLabel,
        productUrl: absoluteUrl(href),
      }),
    ),
    orderLabel: product.inStock ? "Order on WhatsApp" : "Ask about restock",
  };
}

export async function loadPublicShop(slug: string) {
  const business = await getPublicBusiness(slug);
  if (!business) return null;
  const [products, settings] = await Promise.all([
    getPublicProducts(business.id),
    getSettingsMap(business.id),
  ]);
  const categoryNames = categoryNamesInOrder(products);
  return {
    business,
    products,
    settings,
    categories: categoryNames,
    cards: products.map((product) =>
      toShopCard(business, { ...product, category: product.category.name }),
    ),
    contactHref: buildWhatsAppLink(
      business.whatsappNumber,
      generalContactMessage(business.name),
    ),
  };
}

export type PublicShop = NonNullable<Awaited<ReturnType<typeof loadPublicShop>>>;

function categoryNamesInOrder(products: { category: { name: string; sortOrder: number } }[]) {
  const ordered = [...products].sort(
    (left, right) =>
      left.category.sortOrder - right.category.sortOrder ||
      left.category.name.localeCompare(right.category.name),
  );
  const names: string[] = [];
  for (const product of ordered) {
    if (!names.includes(product.category.name)) names.push(product.category.name);
  }
  return names;
}

export function pickShopHighlights(cards: ShopCard[]) {
  const arrivals = [...cards]
    .sort((left, right) => (left.createdAt < right.createdAt ? 1 : -1))
    .slice(0, 4);
  return {
    arrivals: cards.length > 4 ? arrivals : [],
    popular: cards.filter((card) => card.featured),
    bestSelling: cards.filter((card) => card.bestSeller),
  };
}
