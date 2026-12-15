# Dena Hamrah – clickable UI prototype

A Persian (RTL) phone shop, built as a static demo: no back end and no build step. Everything a visitor does (cart, orders, account, wallet, reviews) is kept in their own browser, under the `localStorage` key `dh-state`.

Live: https://idwnis.github.io/dena-hamrah-ui/

## Run and test

```bash
python3 -m http.server 8765
```

- Site: `http://localhost:8765/`
- Smoke tests: `http://localhost:8765/tests/smoke.html?width=1200` and `?width=375`
- Format: `deno fmt --line-width 120 css js tests`

## Structure

| Path | Contents |
| --- | --- |
| `index.html` | Icon sprite, header, footer, bottom navigation; pages render into `#app` |
| `css/` | Plain CSS, loaded in number order; variables in `01-base.css` |
| `js/main.js` | Entry point |
| `js/routes.js` | All routes |
| `js/router.js`, `js/events.js` | Hash router; `data-action`, `data-change`, `data-input`, `data-form` dispatch |
| `js/data/` | Products and other content (shapes in `js/types.js`) |
| `js/store/` | Saved state and business rules: cart, orders, user |
| `js/lib/` | Pure helpers: formatting, dates, catalogue, text |
| `js/components/` | Shared pieces of markup |
| `js/pages/` | One module per page |
| `js/ui/` | Header, search box, sheet, toast |

A page exports `render(param)`, optionally `mount(param)` (returns a clean-up function), and its handlers `actions`, `changes`, `inputs`, `forms`. Text typed by a user always goes through `escapeHtml()`.

## Moving to Next.js

| Hash route | App Router folder | Data source |
| --- | --- | --- |
| `#home` | `app/page` | CMS + Saleor collections |
| `#phones`, `#c-<category>` | `app/category/[slug]` | Saleor `products`; filters in `searchParams` |
| `#p-<id>` | `app/product/[slug]` | Saleor `product`, variants |
| `#s-<query>` | `app/search` | Saleor search |
| `#compare`, `#wish` | `app/compare`, `app/wishlist` | Browser / customer metadata |
| `#cart`, `#checkout` | `app/cart`, `app/checkout` | Saleor `checkout` |
| `#pay`, `#ok` | gateway redirect, `app/checkout/success` | Payment app |
| `#account`, `#wallet`, `#profile`, `#alerts`, `#order-<id>` | `app/account/...` | Saleor `me`, `orders`; custom wallet service |
| `#hamkar`, `#aqsat`, `#shiraz` | `app/partner`, `app/instalments`, `app/shiraz` | Own service / CMS |
| `#about`, `#returns`, `#rules`, `#regguide`, `#blog` | `app/(content)/...` | CMS |

1. Copy `js/types.js`, `js/data/` and `js/lib/` first: they mostly have no DOM code (`lib/html.js` does, and is replaced by JSX).
2. Turn each function in `js/components/` into a React component: `html` templates become JSX, `data-action` becomes `onClick`.
3. Replace `js/store/` with Saleor calls or a client store. Keep the function names so pages change little.
4. Keep the CSS files as global styles, or split them by component.

## What is simulated

- Login code, payment gateway, order progress, wallet top-up, partner approval and notifications.
- Products marked `isSample` have sample prices. Instalment plans, shipping costs and return terms are samples too.
- Trust seals and instalment provider names are placeholders.

## Photos and specifications

Most product photos come from denahamrah.com. The Sony speaker and DualSense photos come from the manufacturer. Products without `hasPhoto` show an icon: JBL Flip 6, JBL Charge 5 and Onyx Studio 8.

Specifications come from denahamrah.com, the makers' sites (Apple, Samsung, Xiaomi, JBL, Harman Kardon, Sony) and, for TCH and Hadron, Iranian and UAE retailers. Check them before using them on the real site.
