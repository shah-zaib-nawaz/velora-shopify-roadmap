export interface WooProduct {
  name: string;
  slug: string;
  regular_price: string;
  sku: string;
  description: string;
}

export function mapWooToShopifyProductInput(woo: WooProduct) {
  return {
    title: woo.name,
    handle: woo.slug,
    descriptionHtml: woo.description,
    variants: [
      {
        price: woo.regular_price,
        sku: woo.sku,
      },
    ],
  };
}
