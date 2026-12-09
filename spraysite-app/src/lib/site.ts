export function getSiteUrl() {
  const url = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000";
  return url.replace(/\/$/, "");
}

export function getHomeBusinessSlug() {
  return process.env.HOME_BUSINESS_SLUG?.trim() ?? "";
}

export function productPath(businessSlug: string, productSlug: string) {
  return `/s/${businessSlug}/products/${productSlug}`;
}

export function shopPath(businessSlug: string) {
  if (businessSlug && businessSlug === getHomeBusinessSlug()) return "/";
  return `/s/${businessSlug}`;
}

export function absoluteUrl(path: string) {
  return `${getSiteUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}
