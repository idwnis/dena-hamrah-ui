/** The parts around every page (their HTML is in index.html): header, mega menu, bottom bar, footer. */
import { $, $$ } from "../lib/html.js";
import { formatNumber } from "../lib/format.js";
import { currentPath, openSection, refresh } from "../router.js";
import { cartCount } from "../store/cart.js";
import { checkout } from "../store/checkout.js";
import { wishlistCount } from "../store/lists.js";
import { currentUser } from "../store/account.js";
import { instalmentsEnabled, toggleInstalments } from "../store/settings.js";
import { toast } from "./toast.js";

const countText = (n) => n ? formatNumber(n) : "";

/** Counters, account name and the instalment module. Runs after every save. */
export function syncLayout() {
  $$("[data-counter=cart]").forEach((el) => (el.textContent = countText(cartCount())));
  $$("[data-counter=wishlist]").forEach((el) => (el.textContent = countText(wishlistCount())));
  const user = currentUser();
  $("#account-label").textContent = user ? user.name || "حساب من" : "ورود | ثبت‌نام";
  document.documentElement.classList.toggle("instalments-on", instalmentsEnabled());
  $("#instalments-toggle").textContent = `ماژول خرید اقساطی: ${
    instalmentsEnabled() ? "روشن (خاموش کنید)" : "خاموش (روشن کنید)"
  }`;
}

export function closeMenu() {
  $("#mega-menu").classList.remove("is-open");
  $("#mega-menu > button").setAttribute("aria-expanded", "false");
}

const ACCOUNT_PATHS = /^(account|wishlist|wish|wallet|profile|alerts|order-)/;

/** Highlights the bottom bar and hides it where a page has its own bar. */
export function syncBottomNav() {
  const path = currentPath();
  document.body.classList.toggle("hide-bottom-nav", /^(p-|checkout$|pay$)/.test(path));
  const tab = /^(p|c)-/.test(path) ? "phones" : ACCOUNT_PATHS.test(path) ? "account" : path;
  $$("#bottom-nav [data-tab]").forEach((a) => a.classList.toggle("is-active", a.dataset.tab === tab));
}

export function startLayout() {
  document.addEventListener("pointerdown", (event) => {
    if (!event.target.closest("#mega-menu")) closeMenu();
  });
  $("#mega-menu").addEventListener("focusout", (event) => {
    if (event.relatedTarget && !$("#mega-menu").contains(event.relatedTarget)) closeMenu();
  });
}

export const actions = {
  "toggle-menu": (button) => button.setAttribute("aria-expanded", $("#mega-menu").classList.toggle("is-open")),

  /** <a href="#page" data-action="open-section" data-section="id"> */
  "open-section": (link, event) => {
    event.preventDefault();
    closeMenu();
    openSection(link.dataset.section, link.getAttribute("href"));
  },

  "toggle-instalments": () => {
    toggleInstalments();
    if (!instalmentsEnabled() && checkout.paymentMethod === "instalments") checkout.paymentMethod = "gateway";
    refresh();
    toast(instalmentsEnabled() ? "ماژول خرید اقساطی روشن شد" : "ماژول خرید اقساطی خاموش شد");
  },
};
