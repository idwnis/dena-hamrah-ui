/** Colour, memory, registry and warranty choices. */
import { colorOf, lowestPrice, memoryLabel } from "../../lib/catalog.js";
import { formatMillions, persianDigits } from "../../lib/format.js";
import { html, smallIcon } from "../../lib/html.js";
import { findVariant } from "./selection.js";

const OptionGroup = (label, options) =>
  html`
    <div class="option-group">
      <div class="option-label">${label}</div>
      <div class="option-list">${options}</div>
    </div>
  `;

function ColorOptions(product, selected) {
  if (!product.colors.length) return null;
  const options = product.colors.map((color, index) => {
    const price = lowestPrice(product.variants.filter((v) => v.colorIndex === index));
    return html`
      <button type="button" class="option ${index === selected.colorIndex &&
        "is-active"}" data-action="choose-variant" data-variant="${findVariant(product, {
          ...selected,
          colorIndex: index,
        }).id}">
        <i style="background:${color.hex}"></i>${color.name}
        ${product.colors.length > 1 && price && html`<small>${formatMillions(price)}</small>`}
      </button>
    `;
  });
  return OptionGroup(html`رنگ: <b>${colorOf(product, selected).name}</b>`, options);
}

/** The price of the chosen memory, and the difference for the others. */
function memoryPrice(variant, selected) {
  if (!variant) return "ناموجود در این رنگ";
  if (!variant.price) return "تماس بگیرید";
  if (variant.id === selected.id || !selected.price) return formatMillions(variant.price);
  const difference = variant.price - selected.price;
  if (!difference) return formatMillions(variant.price);
  return (difference > 0 ? "+" : "−") + formatMillions(Math.abs(difference));
}

function MemoryOptions(product, selected) {
  const memories = new Map(product.variants.filter((v) => v.storage).map((v) => [`${v.storage}-${v.ram}`, v]));
  if (!memories.size) return null;
  const options = [...memories.values()].map(({ storage, ram }) => {
    const variant = product.variants.find((v) =>
      v.colorIndex === selected.colorIndex && v.storage === storage && v.ram === ram
    );
    const isActive = storage === selected.storage && ram === selected.ram;
    return html`
      <button type="button" class="option memory-option ${isActive && "is-active"}" ${variant
        ? html`data-action="choose-variant" data-variant="${variant.id}"`
        : "disabled"}>
        <span>${persianDigits(storage)} گیگ، رم ${persianDigits(ram)}</span>
        <small>${memoryPrice(variant, selected)}</small>
      </button>
    `;
  });
  return OptionGroup(html`حافظه و رم: <b>${memoryLabel(selected)}</b>`, options);
}

/** Facts with only one value are shown as a chosen option. */
const FixedOption = (iconName, text, note) =>
  html`<span class="option is-active">${smallIcon(iconName)} ${text}${
    note && html`<small class="positive">${note}</small>`
  }</span>`;

export const ProductOptions = (product, selected) =>
  html`
    ${ColorOptions(product, selected)}
    ${MemoryOptions(product, selected)}
    ${product.registry && OptionGroup(
      html`وضعیت رجیستری: <b>${product.registry}</b><a class="link" href="#regguide">راهنمای همتا</a>`,
      FixedOption("shield", product.registry, "تضمین‌شده"),
    )}
    ${product.warranty &&
      OptionGroup(html`گارانتی: <b>${product.warranty}</b>`, FixedOption("check", product.warranty))}
  `;
