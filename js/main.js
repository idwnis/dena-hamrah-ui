/** Entry point: connects the handlers, the router and the parts around every page. */
import * as alertDialog from "./components/alert-dialog.js";
import * as cityFields from "./components/city-fields.js";
import * as instalmentCalculator from "./components/instalment-calculator.js";
import * as mobileLoginForm from "./components/mobile-login-form.js";
import * as productRail from "./components/product-rail.js";
import * as trackForm from "./components/track-form.js";
import { register, startEvents } from "./events.js";
import { $ } from "./lib/html.js";
import * as accountPage from "./pages/account/account-page.js";
import { leaveGateway } from "./pages/payment.js";
import { currentPath, onNavigate, startRouter } from "./router.js";
import { notFound, routes } from "./routes.js";
import { onSave } from "./store/state.js";
import * as layout from "./ui/layout.js";
import * as searchBox from "./ui/search-box.js";
import * as sheet from "./ui/sheet.js";

const closeOverlays = () => {
  sheet.closeSheet();
  layout.closeMenu();
  searchBox.closeSearch();
};

/* handlers: shared parts first, then every page once (a page can have two routes) */
[
  alertDialog,
  cityFields,
  instalmentCalculator,
  mobileLoginForm,
  productRail,
  trackForm,
  accountPage,
  layout,
  searchBox,
  sheet,
].forEach(register);
new Set(routes.map((route) => route.page)).forEach(register);

onSave(layout.syncLayout);
onNavigate(() => {
  closeOverlays();
  layout.syncBottomNav();
  if (currentPath() !== "pay") leaveGateway();
});
$("#overlay").addEventListener("click", sheet.closeSheet);
addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeOverlays();
});

layout.syncLayout();
layout.startLayout();
searchBox.startSearchBox();
mobileLoginForm.startCodeInputs();
startEvents();
startRouter(routes, notFound);
