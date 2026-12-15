/**
 * Every page of the site. Paths are the part after "#"; ":" marks a parameter.
 * The last column of the table in README.md gives the matching Next.js folder.
 */
import * as alerts from "./pages/account/alerts.js";
import * as orders from "./pages/account/orders.js";
import * as profile from "./pages/account/profile.js";
import * as wallet from "./pages/account/wallet.js";
import * as cart from "./pages/cart.js";
import * as category from "./pages/category.js";
import * as checkout from "./pages/checkout.js";
import * as compare from "./pages/compare.js";
import * as about from "./pages/content/about.js";
import * as blog from "./pages/content/blog.js";
import * as registryGuide from "./pages/content/registry-guide.js";
import * as returns from "./pages/content/returns.js";
import * as rules from "./pages/content/rules.js";
import * as home from "./pages/home.js";
import * as instalments from "./pages/instalments.js";
import * as notFound from "./pages/not-found.js";
import * as order from "./pages/order.js";
import * as orderSuccess from "./pages/order-success.js";
import * as partner from "./pages/partner.js";
import * as payment from "./pages/payment.js";
import * as phones from "./pages/phones.js";
import * as product from "./pages/product/index.js";
import * as search from "./pages/search.js";
import * as shiraz from "./pages/shiraz.js";
import * as wishlist from "./pages/wishlist.js";

/** @type {{path: string, page: import("./types.js").Page}[]} */
export const routes = [
  { path: "home", page: home },
  /* catalogue */
  { path: "phones", page: phones },
  { path: "c-:category", page: category },
  { path: "p-:product", page: product },
  { path: "s-:query", page: search },
  { path: "compare", page: compare },
  { path: "wish", page: wishlist },
  /* buying */
  { path: "cart", page: cart },
  { path: "checkout", page: checkout },
  { path: "pay", page: payment },
  { path: "ok", page: orderSuccess },
  /* account */
  { path: "account", page: orders },
  { path: "wallet", page: wallet },
  { path: "profile", page: profile },
  { path: "alerts", page: alerts },
  { path: "order-:id", page: order },
  /* services */
  { path: "hamkar", page: partner },
  { path: "aqsat", page: instalments },
  { path: "shiraz", page: shiraz },
  /* text pages */
  { path: "about", page: about },
  { path: "returns", page: returns },
  { path: "rules", page: rules },
  { path: "regguide", page: registryGuide },
  { path: "blog", page: blog },
  { path: "blog-:article", page: blog },
];

export { notFound };
