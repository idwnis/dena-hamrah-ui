/** #alerts: my price alerts, questions and reviews. */
import { alertTarget } from "../../components/alert-dialog.js";
import { formatNumber } from "../../lib/format.js";
import { escapeHtml, html } from "../../lib/html.js";
import { refresh } from "../../router.js";
import { myPosts, removePost } from "../../store/posts.js";
import { toast } from "../../ui/toast.js";
import { createAccountPage } from "./account-page.js";

const GROUPS = [
  {
    kind: "alerts",
    title: "اطلاع‌رسانی‌ها",
    text: () => "موجودی و تغییر قیمت با پیامک",
    empty: "روی زنگ کنار عکس هر کالا بزنید تا از موجودی و قیمت آن باخبر شوید.",
  },
  { kind: "questions", title: "پرسش‌های من", text: (post) => escapeHtml(post.text), empty: "پرسشی ثبت نکرده‌اید." },
  {
    kind: "reviews",
    title: "نظرهای من",
    text: (post) => `${formatNumber(post.rating)} از ۵، ${escapeHtml(post.text)}`,
    empty: "نظری ثبت نکرده‌اید.",
  },
];

const Row = (post, { kind, text }) => {
  const { name, link } = alertTarget(post.productId);
  return html`
    <div class="activity-row">
      <a href="${link}"><b>${name}</b><small>${text(post)}</small></a>
      <button type="button" class="link" data-action="delete-post" data-kind="${kind}"
        data-id="${post.createdAt}">حذف</button>
    </div>
  `;
};

const Alerts = () =>
  html`
    <h1 class="sr-only">اطلاع‌رسانی و پرسش‌ها</h1>
    ${GROUPS.map((group) => {
      const posts = myPosts(group.kind);
      return html`
        <section class="activity-group">
          <h2>${group.title}</h2>
          ${posts.length ? posts.map((post) => Row(post, group)) : html`<p class="muted">${group.empty}</p>`}
        </section>
      `;
    })}
  `;

export const { render, mount } = createAccountPage("alerts", Alerts);

export const actions = {
  /* also used on the product page */
  "delete-post": ({ dataset }) => {
    removePost(dataset.kind, Number(dataset.id));
    refresh();
    toast("حذف شد");
  },
};
