// Tried in order; the second is only called when the first fails.
const RATE_URLS = [
  "https://api.frankfurter.app/latest?from=EUR&to=USD,GBP",
  "https://allratestoday.com/api/compat/frankfurter/latest?from=EUR&to=USD,GBP",
];

export async function getExchangeRates() {
  for (const url of RATE_URLS) {
    try {
      const res = await fetch(url, {
        next: { revalidate: 3600 }, // cache for 1 hour
      });
      if (!res.ok) continue;
      const { rates } = await res.json();
      if (rates?.USD > 0 && rates?.GBP > 0) {
        return { usd: rates.USD, gbp: rates.GBP };
      }
    } catch {
      // try the next source
    }
  }
  return { usd: 1.08, gbp: 0.86 }; // fallback
}
 
// Convert EUR price to target currency
export function convertPrice(eurAmount, currency, rates) {
  if (!eurAmount) return 0;
  const amount = parseFloat(eurAmount);
  if (currency === "euro") return amount;
  if (currency === "pound") return parseFloat((amount * rates.gbp).toFixed(2));
  return parseFloat((amount * rates.usd).toFixed(2)); // dollar
}
 
export function getCurrencyCode(currency) {
  if (currency === "euro") return "EUR";
  if (currency === "pound") return "GBP";
  return "USD";
}
 
export function formatPrice(amount, currency) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: getCurrencyCode(currency),
  }).format(amount);
}
 