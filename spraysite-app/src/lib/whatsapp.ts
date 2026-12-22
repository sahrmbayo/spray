export function buildWhatsAppLink(number: string, message: string) {
  const digits = number.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function productOrderMessage(input: {
  businessName: string;
  productName: string;
  size: string;
  priceLabel: string;
  productUrl: string;
}) {
  return `Hi ${input.businessName}, I'm interested in the ${input.productName} (${input.size}) listed at ${input.priceLabel}. Is it available? This message is from the ${input.businessName} website. ${input.productUrl}`;
}

export function generalContactMessage(businessName: string) {
  return `Hi ${businessName}, I'd like to ask about your shop. This message is from the ${businessName} website.`;
}
