import { currencyCode } from "@/lib/money";

export function ProductJsonLd({
  name,
  description,
  imageUrl,
  brand,
  sku,
  url,
  price,
  currencySymbol,
  inStock,
}: {
  name: string;
  description: string;
  imageUrl: string | null;
  brand: string;
  sku: string;
  url: string;
  price: number;
  currencySymbol: string;
  inStock: boolean;
}) {
  const code = currencyCode(currencySymbol);
  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    description,
    sku,
    url,
    image: imageUrl ? [imageUrl] : undefined,
    brand: { "@type": "Brand", name: brand },
    offers: {
      "@type": "Offer",
      url,
      price: (price / 100).toFixed(2),
      ...(code ? { priceCurrency: code } : {}),
      availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
