import { cities, OTHER_CITY } from "../config.js";
import { $, escapeHtml, html } from "../lib/html.js";
import { markInvalid, valueOf } from "../ui/forms.js";

/** City select, with a text field for cities that are not in the list. */
export const CityFields = ({ city, otherCity }) =>
  html`
    <div class="field">
      <label for="city">شهر</label>
      <select id="city" data-change="choose-city">
        ${cities.map((c) => html`<option ${c === city && "selected"}>${c}</option>`)}
      </select>
    </div>
    <div class="field" id="other-city-field" ${city !== OTHER_CITY && "hidden"}>
      <label for="other-city">نام شهر</label>
      <input id="other-city" value="${escapeHtml(otherCity)}" placeholder="مثلاً: اصفهان" autocomplete="address-level2">
      <span class="field-error">نام شهر را وارد کنید.</span>
    </div>
  `;

/** @returns {{city: string, otherCity: string}|null} null when the city name is missing */
export function readCity() {
  const city = valueOf("#city");
  const otherCity = city === OTHER_CITY ? valueOf("#other-city") : "";
  if (city === OTHER_CITY && markInvalid("#other-city", !otherCity)) return null;
  return { city, otherCity };
}

export const changes = {
  "choose-city": (select) => {
    const isOther = select.value === OTHER_CITY;
    $("#other-city-field").hidden = !isOther;
    if (isOther) $("#other-city").focus();
  },
};
