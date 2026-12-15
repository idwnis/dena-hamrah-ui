/** Which variant (colour and memory) of a product is chosen. It is kept in the address: ?variant=a57-2 */
import { lowestPrice } from "../../lib/catalog.js";
import { currentQuery } from "../../router.js";

/** The variant in the address bar, otherwise the cheapest one. */
export function selectedVariant(product) {
  const id = currentQuery().get("variant");
  const price = lowestPrice(product.variants);
  return product.variants.find((v) => v.id === id) ??
    product.variants.find((v) => v.price === price) ??
    product.variants[0];
}

/** The variant with this colour and memory, or any other one in the same colour. */
export function findVariant(product, { colorIndex, storage, ram }) {
  const sameColor = product.variants.filter((v) => v.colorIndex === colorIndex);
  return sameColor.find((v) => v.storage === storage && v.ram === ram) ?? sameColor[0] ?? product.variants[0];
}
