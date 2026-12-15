/** Reviews, questions and price/stock alerts written by users. */
import { sampleAnswers, sampleReviews } from "../data/samples.js";
import { currentMobile, currentUser } from "./account.js";
import { hasReceived } from "./orders.js";
import { save, state } from "./state.js";

/** A timestamp that no other post has, because it is also the post's id. */
const uniqueTime = () => {
  const used = new Set([...state.reviews, ...state.questions, ...state.alerts].map((p) => p.createdAt));
  let time = Date.now();
  while (used.has(time)) time++;
  return time;
};
const add = (kind, post) => {
  state[kind].unshift({ createdAt: uniqueTime(), mobile: currentMobile(), ...post });
  save();
};

/** A few samples per product, always the same ones for the same product. */
const pickSamples = (list, product, count) =>
  Array.from({ length: count }, (_, i) => list[(product.shopId + i * 2) % list.length])
    .filter((item, i, all) => all.indexOf(item) === i);

/** The user's own reviews first, then the samples (which have no `createdAt`). */
export const reviewsOf = (product) => [
  ...state.reviews.filter((r) => r.productId === product.id),
  ...pickSamples(sampleReviews, product, 2 + product.shopId % 2),
];
export const averageRating = (reviews) =>
  Math.round(reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length * 10) / 10;

export const questionsOf = (product) => state.questions.filter((q) => q.productId === product.id);
export const answersOf = (product) => pickSamples(sampleAnswers, product, 2);

export const addReview = (productId, rating, text) =>
  add("reviews", {
    productId,
    rating,
    text,
    authorName: currentUser()?.name ?? "",
    isBuyer: hasReceived(currentMobile(), productId),
  });
export const addQuestion = (productId, text) => add("questions", { productId, text });

export const hasAlert = (productId) => state.alerts.some((a) => a.productId === productId);
export const addAlert = (productId, mobile) => add("alerts", { productId, mobile });
export function removeAlert(productId) {
  state.alerts = state.alerts.filter((a) => a.productId !== productId);
  save();
}

/** @param {"reviews"|"questions"|"alerts"} kind */
export const myPosts = (kind) => state[kind].filter((p) => p.mobile === currentMobile());
export function removePost(kind, createdAt) {
  state[kind] = state[kind].filter((p) => p.createdAt !== createdAt);
  save();
}
