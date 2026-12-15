/** The instalment module is optional: ?bnpl=1 or ?bnpl=0 in the URL, or the button in the footer. */
import { INSTALMENT_MIN_PRICE } from "../config.js";
import { save, state } from "./state.js";

const fromUrl = new URLSearchParams(location.search).get("bnpl");
if (fromUrl !== null) state.instalmentsEnabled = fromUrl === "1";

export const instalmentsEnabled = () => state.instalmentsEnabled;
export const canPayByInstalments = (price) => state.instalmentsEnabled && price >= INSTALMENT_MIN_PRICE;

export function toggleInstalments() {
  state.instalmentsEnabled = !state.instalmentsEnabled;
  save();
}
