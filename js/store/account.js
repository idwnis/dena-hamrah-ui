/** Log-in, profile and wallet. The account is created on the first log-in. */
import { HOME_CITY, OTHER_CITY } from "../config.js";
import { clearSavedData, save, state } from "./state.js";

const newUser = () => ({
  name: "",
  city: HOME_CITY,
  otherCity: "",
  address: "",
  postalCode: "",
  wallet: 0,
  transactions: [],
});

/** @returns {import("../types.js").User|null} */
export const currentUser = () => state.users[state.currentMobile] ?? null;
export const currentMobile = () => state.currentMobile;

export function logIn(mobile) {
  state.users[mobile] ??= newUser();
  state.currentMobile = mobile;
  save();
}

export function logOut() {
  state.currentMobile = null;
  save();
}

export function updateProfile(changes) {
  Object.assign(currentUser(), changes);
  save();
}

/** City as text, also when "other cities" is chosen. */
export const cityName = ({ city, otherCity }) => city === OTHER_CITY ? otherCity : city;

/** Adds to the wallet, or takes from it when `amount` is negative. */
export function addTransaction(mobile, amount, title) {
  const user = state.users[mobile];
  user.wallet += amount;
  user.transactions.unshift({ createdAt: Date.now(), amount, title });
  save();
}

export function eraseEverything() {
  clearSavedData();
}
