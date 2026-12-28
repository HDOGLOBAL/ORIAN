import { slugify } from "@/utils/slugify";

const NAME_LIMIT = 80;

function productNameSlug(name) {
  const slug = slugify(name).slice(0, NAME_LIMIT).replace(/-+$/g, "");
  return slug || "product";
}

// /shop/90351-ceado-es700-cover
// Products without a code keep the internal id at the end so the old link still resolves.
export function productPublicSlug(product) {
  if (!product) return "";
  const id = String(product.id || product._id || "");
  const name = productNameSlug(product.name);
  const sku = slugify(product.sku);
  if (sku) return `${sku}-${name}`;
  if (id) return `${name}-${id}`;
  return name;
}

export function productPublicPath(product) {
  const slug = productPublicSlug(product);
  return slug ? `/shop/${slug}` : "/shop";
}

export function normalizePublicKey(param) {
  let key = String(param || "").trim();
  try {
    key = decodeURIComponent(key);
  } catch {
    // Keep the raw value when the address is not encoded.
  }
  return key.toLowerCase();
}

function escapeRegex(value) {
  return String(value).replace(/[-[\]{}()*+?.,\\^$|#\s]/g, "\\$&");
}

// The public address drops dots and other marks, so 9100.1 is stored as 91001.
// Allow a few non-letter marks between the remaining characters when looking the code up.
export function skuLoosePrefixRegex(slugPrefix) {
  const parts = String(slugPrefix || "").split("-").filter(Boolean);
  if (!parts.length) return null;
  const body = parts
    .map((part) => [...part].map((char) => escapeRegex(char)).join("[^A-Za-z0-9]{0,6}"))
    .join("[^A-Za-z0-9]{0,6}");
  return new RegExp("^[^A-Za-z0-9]{0,6}" + body, "i");
}

export function skuSlugMatchesPublicKey(sku, lookupKey) {
  const skuSlug = slugify(sku);
  if (!skuSlug || !lookupKey) return false;
  return lookupKey === skuSlug || lookupKey.startsWith(`${skuSlug}-`);
}

export function chooseProductByPublicKey(candidates, lookupKey) {
  let exact = null;
  let exactLength = -1;
  let prefix = null;
  let prefixLength = -1;

  for (const candidate of candidates || []) {
    if (!skuSlugMatchesPublicKey(candidate?.sku, lookupKey)) continue;
    const skuSlug = slugify(candidate.sku);
    const canonical = productPublicSlug(candidate);
    if (lookupKey === canonical && skuSlug.length > exactLength) {
      exact = candidate;
      exactLength = skuSlug.length;
      continue;
    }
    if (skuSlug.length > prefixLength) {
      prefix = candidate;
      prefixLength = skuSlug.length;
    }
  }

  return exact || prefix || null;
}
