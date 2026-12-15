/**
 * Hash router. js/routes.js holds the table; each route points at one page module.
 * In Next.js every row of that table becomes a folder in `app/`.
 */
import { $ } from "./lib/html.js";

let routes = [];
let notFoundPage;
let cleanUp;
let pendingSection = null;
const leaveListeners = [];

/** "#p-a57?variant=a57-2" → path "p-a57", query variant=a57-2 */
export const currentPath = () => location.hash.slice(1).split("?")[0] || "home";
export const currentQuery = () => new URLSearchParams(location.hash.split("?")[1] ?? "");

/** Changes the query without opening the page again, so filters and choices stay in the address bar. */
export function replaceQuery(query) {
  const text = new URLSearchParams(query).toString();
  history.replaceState(null, "", `#${currentPath()}${text && `?${text}`}`);
}

/** "p-:id" matches "p-a57" with the parameter "a57". */
function matchRoute(path) {
  for (const route of routes) {
    const [prefix, hasParam] = route.path.split(":");
    if (!hasParam && path === prefix) return { page: route.page };
    if (hasParam && path.startsWith(prefix) && path.length > prefix.length) {
      try {
        return { page: route.page, param: decodeURIComponent(path.slice(prefix.length)) };
      } catch {
        return null;
      }
    }
  }
  return null;
}

function render() {
  cleanUp?.();
  const { page, param } = matchRoute(currentPath()) ?? { page: notFoundPage };
  $("#app").innerHTML = page.render(param);
  cleanUp = page.mount?.(param);
  const heading = $("#app h1:not(.sr-only)")?.textContent.trim().slice(0, 70);
  document.title = `${heading || "فروشگاه اینترنتی موبایل"} | دنا همراه`;
}

/** Opens the page in the address bar, at the top or at the section asked for. */
function openPage() {
  leaveListeners.forEach((listener) => listener());
  render();
  const section = pendingSection && document.getElementById(pendingSection);
  pendingSection = null;
  if (section) setTimeout(() => section.scrollIntoView({ block: "start" }), 30);
  else scrollTo(0, 0);
}

/** Draws the current page again after its data changed, keeping the scroll position. */
export function refresh() {
  const y = scrollY;
  render();
  scrollTo(0, y);
}

export function navigate(hash) {
  if ((location.hash || "#home") === hash) openPage();
  else location.hash = hash;
}

/** Scrolls to a section, opening its page first when needed. */
export function openSection(sectionId, hash) {
  const section = document.getElementById(sectionId);
  if (section) return section.scrollIntoView({ behavior: "smooth", block: "start" });
  pendingSection = sectionId;
  navigate(hash);
}

/** Runs `listener` every time a page is opened, before it is drawn. */
export const onNavigate = (listener) => leaveListeners.push(listener);

export function startRouter(table, notFound) {
  routes = table;
  notFoundPage = notFound;
  addEventListener("hashchange", openPage);
  /* a link to the page that is already open fires no hashchange */
  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[href^='#']");
    if (!link || link.dataset.action || link.getAttribute("href") !== (location.hash || "#home")) return;
    event.preventDefault();
    openPage();
  });
  openPage();
}
