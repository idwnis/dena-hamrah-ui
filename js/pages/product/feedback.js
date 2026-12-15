/** Reviews and questions of a product. */
import { Stars } from "../../components/common.js";
import { formatDate } from "../../lib/dates.js";
import { formatNumber, whatsappLink } from "../../lib/format.js";
import { $$, escapeHtml, html, icon } from "../../lib/html.js";
import { answersOf, averageRating, questionsOf, reviewsOf } from "../../store/posts.js";

/** Reviews without a date are the samples. */
const PostFooter = (post, kind) =>
  post.createdAt
    ? html`
      <small class="muted">${formatDate(post.createdAt)}، ثبت‌شده در همین مرورگر</small>
      <button type="button" class="link fine-print" data-action="delete-post" data-kind="${kind}"
        data-id="${post.createdAt}">حذف</button>
    `
    : html`<small class="muted">نظر نمونه</small>`;

const Review = (review) =>
  html`
    <div class="comment">
      ${Stars(review.rating, "at-start")}
      <b>${escapeHtml(review.authorName) || "کاربر مهمان"}${review.isBuyer && html`
        <span class="status is-done">خریدار</span>
      `}</b>
      <p>${escapeHtml(review.text)}</p>
      ${PostFooter(review, "reviews")}
    </div>
  `;

const StarPicker = () =>
  html`
    <div class="stars star-picker" role="group" aria-label="امتیاز شما">
      ${[1, 2, 3, 4, 5].map((n) =>
        html`
          <button type="button" data-action="pick-rating" data-rating="${n}" aria-pressed="false"
            aria-label="${formatNumber(n)} از ۵">${icon("star")}</button>
        `
      )}
    </div>
  `;

export const ratingText = (product) => {
  const reviews = reviewsOf(product);
  return `${formatNumber(averageRating(reviews))} از ۵ (${formatNumber(reviews.length)} نظر)`;
};

export function Reviews(product) {
  const reviews = reviewsOf(product);
  const average = averageRating(reviews);
  return html`
    <div class="reviews">
      <div class="review-summary">
        <b>${formatNumber(average)} از ۵</b>
        ${Stars(Math.round(average))}
        <p class="muted">${formatNumber(
          reviews.length,
        )} نظر ثبت شده. خریدارانی که کالا را تحویل گرفته‌اند برچسب «خریدار» می‌گیرند.</p>
      </div>
      <form class="feedback-form" data-form="review">
        <b>نظر شما درباره ${product.shortName}</b>
        ${StarPicker()}
        <textarea name="text" rows="3" aria-label="متن نظر" placeholder="تجربه‌تان از این کالا را بنویسید…" required></textarea>
        <button class="btn navy">ثبت نظر</button>
      </form>
    </div>
    ${reviews.map(Review)}
  `;
}

const Question = (product, question) =>
  html`
    <div class="comment">
      <b>${escapeHtml(question.text)}</b>
      <p class="muted">در انتظار پاسخ کارشناس. برای پاسخ سریع‌تر <a class="link" href="${whatsappLink(
        `سلام، درباره ${product.latinName}: ${question.text}`,
      )}">در واتساپ بپرسید</a>.</p>
      ${PostFooter(question, "questions")}
    </div>
  `;

const SampleAnswer = ({ question, answer }) =>
  html`
    <div class="comment">
      <b>${question}</b>
      <p><span class="status is-done">پاسخ دنا همراه</span> ${answer}</p>
      <small class="muted">پرسش نمونه</small>
    </div>
  `;

export const Questions = (product) =>
  html`
    <form class="feedback-form question-form" data-form="question">
      <b>سؤالی درباره این کالا دارید؟</b>
      <span class="muted">کارشناسان دنا همراه پاسخ می‌دهند و با پیامک خبرتان می‌کنیم.</span>
      <textarea name="text" rows="2" aria-label="متن پرسش" placeholder="مثلاً: این نسخه از eSIM پشتیبانی می‌کند؟"
        required></textarea>
      <button class="btn navy">ارسال پرسش</button>
    </form>
    ${questionsOf(product).map((q) => Question(product, q))}
    ${answersOf(product).map(SampleAnswer)}
  `;

/* ---------- star picker and half-written texts ---------- */

const starButtons = () => $$(".star-picker button");
export const pickedRating = () => starButtons().filter((b) => b.classList.contains("is-active")).length;
export const pickRating = (rating) =>
  starButtons().forEach((b) => {
    const n = Number(b.dataset.rating);
    b.classList.toggle("is-active", n <= rating);
    b.setAttribute("aria-pressed", String(n === rating));
  });

/** Runs `redraw` and puts back what the visitor was writing. */
export function keepDrafts(redraw) {
  const texts = $$(".feedback-form textarea").map((t) => t.value);
  const rating = pickedRating();
  redraw();
  $$(".feedback-form textarea").forEach((t, i) => (t.value = texts[i]));
  pickRating(rating);
}
