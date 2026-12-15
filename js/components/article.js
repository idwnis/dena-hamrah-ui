import { html } from "../lib/html.js";
import { Breadcrumb } from "./common.js";

/** A text page. `parent` is an optional breadcrumb item: ["وبلاگ", "#blog"] */
export const Article = ({ title, lead, body, parent }) =>
  html`
    <div class="container">
      ${Breadcrumb(...[parent, [title]].filter(Boolean))}
      <article class="article">
        <h1>${title}</h1>
        ${lead && html`<p class="lead">${lead}</p>`}
        ${body}
      </article>
    </div>
  `;
