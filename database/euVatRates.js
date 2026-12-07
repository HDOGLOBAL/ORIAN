// Standard VAT rates for EU member states. Mainland rates only.
// Greece is GR in the country list and EL at VIES.

export const EU_VAT_RATES = [
  { name: "Austria", code: "AT", viesCode: "AT", ratePercent: 20 },
  { name: "Belgium", code: "BE", viesCode: "BE", ratePercent: 21 },
  { name: "Bulgaria", code: "BG", viesCode: "BG", ratePercent: 20 },
  { name: "Croatia", code: "HR", viesCode: "HR", ratePercent: 25 },
  { name: "Cyprus", code: "CY", viesCode: "CY", ratePercent: 19 },
  { name: "Czech Republic", code: "CZ", viesCode: "CZ", ratePercent: 21 },
  { name: "Denmark", code: "DK", viesCode: "DK", ratePercent: 25 },
  { name: "Estonia", code: "EE", viesCode: "EE", ratePercent: 24 },
  { name: "Finland", code: "FI", viesCode: "FI", ratePercent: 25.5 },
  { name: "France", code: "FR", viesCode: "FR", ratePercent: 20 },
  { name: "Germany", code: "DE", viesCode: "DE", ratePercent: 19 },
  { name: "Greece", code: "GR", viesCode: "EL", ratePercent: 24 },
  { name: "Hungary", code: "HU", viesCode: "HU", ratePercent: 27 },
  { name: "Ireland", code: "IE", viesCode: "IE", ratePercent: 23 },
  { name: "Italy", code: "IT", viesCode: "IT", ratePercent: 22 },
  { name: "Latvia", code: "LV", viesCode: "LV", ratePercent: 21 },
  { name: "Lithuania", code: "LT", viesCode: "LT", ratePercent: 21 },
  { name: "Luxembourg", code: "LU", viesCode: "LU", ratePercent: 17 },
  { name: "Malta", code: "MT", viesCode: "MT", ratePercent: 18 },
  { name: "Netherlands", code: "NL", viesCode: "NL", ratePercent: 21 },
  { name: "Poland", code: "PL", viesCode: "PL", ratePercent: 23 },
  { name: "Portugal", code: "PT", viesCode: "PT", ratePercent: 23 },
  { name: "Romania", code: "RO", viesCode: "RO", ratePercent: 21 },
  { name: "Slovakia", code: "SK", viesCode: "SK", ratePercent: 23 },
  { name: "Slovenia", code: "SI", viesCode: "SI", ratePercent: 22 },
  { name: "Spain", code: "ES", viesCode: "ES", ratePercent: 21 },
  { name: "Sweden", code: "SE", viesCode: "SE", ratePercent: 25 },
];

const byName = new Map(EU_VAT_RATES.map((country) => [country.name, country]));
const byVies = new Map(EU_VAT_RATES.map((country) => [country.viesCode, country]));
byVies.set("GR", byName.get("Greece"));

export function getEuCountryByName(name) {
  if (!name) return null;
  return byName.get(String(name).trim()) || null;
}

export function getEuCountryByViesCode(code) {
  if (!code) return null;
  return byVies.get(String(code).trim().toUpperCase()) || null;
}

export function normalizeViesCountryCode(code) {
  const cleaned = String(code || "").trim().toUpperCase();
  if (cleaned === "GR") return "EL";
  return cleaned;
}
