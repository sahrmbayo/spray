/** New Sierra Leonean leone, ISO 4217 SLE. Every shop displays this. */
export const LEONE_SYMBOL = "NLe";
export const LEONE_CODE = "SLE";
export const LEONE_LABEL = "New Sierra Leonean leone";

const CURRENCY_CODES: Record<string, string> = {
  NLe: LEONE_CODE,
  SLE: LEONE_CODE,
  "GH₵": "GHS",
  "₵": "GHS",
  GHS: "GHS",
  $: "USD",
  USD: "USD",
  "£": "GBP",
  GBP: "GBP",
  "€": "EUR",
  EUR: "EUR",
  "₦": "NGN",
  NGN: "NGN",
};

/** Prices are stored as integers in minor units. 4500 with NLe is NLe 45.00. */
export function formatPrice(minor: number, currency: string) {
  const negative = minor < 0;
  const absolute = Math.abs(minor);
  const whole = Math.floor(absolute / 100);
  const fraction = String(absolute % 100).padStart(2, "0");
  const gap = /[A-Za-z]$/.test(currency) ? " " : "";
  return `${negative ? "-" : ""}${currency}${gap}${whole}.${fraction}`;
}

export function parseMajorPrice(input: string) {
  const trimmed = input.trim();
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) return null;
  const [whole, fraction = ""] = trimmed.split(".");
  const minor = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  if (!Number.isSafeInteger(minor) || minor > 10_000_000) return null;
  return minor;
}

export function minorToMajorInput(minor: number) {
  const absolute = Math.abs(minor);
  return `${Math.floor(absolute / 100)}.${String(absolute % 100).padStart(2, "0")}`;
}

export function currencyCode(symbol: string) {
  return CURRENCY_CODES[symbol.trim()] ?? null;
}
