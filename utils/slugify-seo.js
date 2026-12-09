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
