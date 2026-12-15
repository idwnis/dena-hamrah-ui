/** Small pieces used on many pages. */
import { html, icon, smallIcon } from "../lib/html.js";
import { whatsappLink } from "../lib/format.js";
import { shop } from "../config.js";

/** Breadcrumb(["تبلت", "#c-tablet"], ["iPad"]) — the last item has no link. */
export const Breadcrumb = (...items) =>
  html`
    <div class="breadcrumb">
      <a href="#home">دنا همراه</a>
      ${items.map(([title, href]) =>
        html`${smallIcon("chev")}${href ? html`<a href="${href}">${title}</a>` : html`<span>${title}</span>`}`
      )}
    </div>
  `;

export const SectionHead = (title, subtitle, tag = "h2") =>
  html`
    <div class="section-head">
      <div>
        <${tag}>${title}</${tag}>${subtitle && html`<p>${subtitle}</p>`}</div>
    </div>
  `;

/**
 * A centred message: empty cart, order placed, page not found…
 * `tone`: "" (green), "is-quiet" (grey) or "is-waiting" (yellow).
 */
export const MessagePage = ({ iconName, tone = "", title, text, content, className = "" }) =>
  html`
    <div class="container">
      <div class="message-page ${className}">
        ${iconName && html`<div class="message-icon ${tone}">${icon(iconName)}</div>`}
        <h1>${title}</h1>
        ${text && html`<p class="muted">${text}</p>`}
        ${content}
      </div>
    </div>
  `;

export const EmptyState = (title, text, content) =>
  html`<div class="empty-state"><b>${title}</b><p class="muted">${text}</p>${content}</div>`;

export const FeatureList = (features, className = "") =>
  html`
    <div class="feature-list ${className}">
      ${features.map(([iconName, title, text]) =>
        html`<div>${icon(iconName)}<b>${title}</b><span>${text}</span></div>`
      )}
    </div>
  `;

/** Rows of "label: value". Rows without a value are skipped. */
export const Details = (rows) =>
  html`
    <div class="details">
      ${rows.filter(([, value]) => value).map(([label, value]) =>
        html`<div><span>${label}</span><b>${value}</b></div>`
      )}
    </div>
  `;

export const InfoBox = (iconName, text) => html`<div class="info-box">${smallIcon(iconName)}<span>${text}</span></div>`;

export const PrototypeNote = (text) => html`<p class="prototype-note">${text}</p>`;

export const PhoneNumber = () => html`<span class="ltr">${shop.phoneLabel}</span>`;
export const CallButton = (label, className = "navy") =>
  html`<a class="btn ${className}" href="tel:${shop.phone}">${smallIcon("phone")} ${label}</a>`;
export const WhatsappButton = (message, label = "واتساپ", className = "") =>
  html`<a class="btn green ${className}" href="${whatsappLink(message)}">${smallIcon("wa")} ${label}</a>`;

/** Five stars, the first `rating` of them filled. */
export const Stars = (rating, className = "") =>
  html`
    <span class="stars ${className}">
      ${[1, 2, 3, 4, 5].map((n) =>
        html`
          <svg class="icon ${n <= rating && "is-filled"}">
            <use href="#i-star" />
          </svg>
        `
      )}
    </span>
  `;
