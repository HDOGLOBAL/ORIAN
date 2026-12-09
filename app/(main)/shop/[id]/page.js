import CountrySelectorWrapper from "@/components/clients/CountrySelectorWrapper";
import ProductPage from "@/components/clients/ProductCartC";
import RelatedProduct from "@/components/detailProduct/RelatedProduct";
import ProductSchema from "@/components/seo/ProductSchema";
import { getProductByPublicKey } from "@/database/queries";
import { productPublicSlug } from "@/utils/slugify-seo";
import { getCurrency } from "@/utils/getCookieServer";
import { notFound, permanentRedirect } from "next/navigation";
import { SupportStatusProvider } from "@/providers/SupportStatusProvider";
import {
  getLocalizedProductSeo,
  getRequestLanguage,
  getRequestHost,
  getDomainFromHost,
} from "@/utils/seoMetadata";
import { getExchangeRates } from "@/utils/getExchangeRates";

export async function generateMetadata(props) {
  const params = await props.params;
  const { id } = params;
  const lang = await getRequestLanguage();
  const host = await getRequestHost();
  const domain = getDomainFromHost(host);
  const product = await getProductByPublicKey(id);

  return getLocalizedProductSeo(product, lang, domain);
}

export default async function page(props) {
  const params = await props.params;
  const { id } = params;

  const [product, currency, lang, rates, host] = await Promise.all([
    getProductByPublicKey(id),
    getCurrency(),
    getRequestLanguage(),
    getExchangeRates(),
    getRequestHost(),
  ]);

  if (!product) notFound();

  const canonical = productPublicSlug(product);
  let requested = id;
  try {
    requested = decodeURIComponent(id);
  } catch {
    requested = id;
  }
  if (requested.toLowerCase() !== canonical) {
    permanentRedirect(`/shop/${canonical}`);
  }

  const domain = getDomainFromHost(host);

  return (
    <SupportStatusProvider>
      <ProductSchema product={product} currency={currency} lang={lang} domain={domain} />
      <CountrySelectorWrapper />
      <div>
        <ProductPage product={product} currency={currency} lang={lang} rates={rates} />
        <RelatedProduct category={product?.categoryId} />
      </div>
    </SupportStatusProvider>
  );
}
