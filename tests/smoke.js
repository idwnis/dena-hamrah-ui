/**
 * End-to-end smoke tests. Open tests/smoke.html on the dev server.
 *
 * Every test drives the real page in an iframe through visible text and form labels only,
 * so this file also works as the acceptance list for the Next.js version.
 *
 * ?page=../index.html  page under test
 * ?width=375           iframe width
 *
 * Your own saved data (cart, account…) is put back when the run ends.
 */
const params = new URLSearchParams(location.search);
const PAGE = params.get("page") || "../index.html";
const frame = document.getElementById("app");
if (params.get("width")) frame.style.width = params.get("width") + "px";

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const tests = [];
const test = (name, run) => tests.push({ name, run });
const errors = [];

/* ---------- page helpers ---------- */
const doc = () => frame.contentDocument;
const main = () => doc().querySelector("#app");
const text = (el = main()) => el.innerText.replace(/\s+/g, " ");
const visible = (el) => el.getClientRects().length > 0;

async function open(route, query = "") {
  frame.src = "about:blank";
  await wait(20);
  await new Promise((resolve) => {
    frame.onload = resolve;
    frame.src = `${PAGE}?t=${Math.random()}${query}#${route}`;
  });
  frame.contentWindow.addEventListener("error", (e) => errors.push(e.message));
  for (let i = 0; i < 60 && !main()?.children.length; i++) await wait(50);
  await wait(60);
}
async function go(route) {
  frame.contentWindow.location.hash = "#" + route;
  await wait(90);
}
function find(label, root = doc()) {
  const all = [...root.querySelectorAll("a, button, label, summary")].filter(visible);
  const name = (el) => (el.getAttribute("aria-label") || el.innerText).replace(/\s+/g, " ").trim();
  const el = all.find((e) => name(e) === label) || all.find((e) => name(e).includes(label));
  if (!el) throw new Error(`nothing to click: "${label}"`);
  return el;
}
async function click(label, root) {
  find(label, root).click();
  await wait(90);
}
async function fill(label, value) {
  const l = [...doc().querySelectorAll("label")].find((x) => visible(x) && x.innerText.includes(label));
  if (!l) throw new Error(`no field: "${label}"`);
  const el = l.control;
  el.value = value;
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  await wait(60);
}
/** The phone layout does not show the account name. */
const isSmall = () => doc().defaultView.innerWidth < 600;
function see(...parts) {
  for (const p of parts) if (!text(doc().body).includes(p)) throw new Error(`text not found: "${p}"`);
}
function notSee(p) {
  if (text(doc().body).includes(p)) throw new Error(`unexpected text: "${p}"`);
}
function equal(a, b, what) {
  if (a !== b) throw new Error(`${what}: expected ${b}, got ${a}`);
}
async function enterCode() {
  for (const box of doc().querySelectorAll("[inputmode=numeric][maxlength='1']")) {
    box.value = "1";
    box.dispatchEvent(new Event("input", { bubbles: true }));
  }
  await click("تأیید و ادامه");
}
async function login(mobile = "09121112233") {
  await go("account");
  await fill("شماره موبایل", mobile);
  await click("ارسال کد تأیید");
  await enterCode();
}
async function demo() {
  await open("account");
  await click("ورود با حساب نمونه");
}
/** From a filled cart to the payment step. */
async function toPayment() {
  await go("checkout");
  await fill("نام و نام خانوادگی", "علی تست");
  await fill("نشانی", "خیابان زند، پلاک ۱");
  await click("ادامه");
  await click("ادامه");
}
async function buy(id) {
  await go("p-" + id);
  await click("افزودن به سبد");
}
const balance = () => text(main().querySelector(".wallet-balance b"));

/* ---------- tests ---------- */
const ROUTES = [
  "home",
  "phones",
  "p-s26ultra",
  "p-nokia105",
  "cart",
  "checkout",
  "account",
  "wish",
  "compare",
  "hamkar",
  "shiraz",
  "about",
  "returns",
  "rules",
  "regguide",
  "blog",
  "blog-budget",
  "blog-memory",
  "blog-check",
  "c-watch",
  "c-buds",
  "c-tablet",
  "c-speaker",
  "c-console",
  "c-acc",
  "p-x1409",
  "s-iphone",
];

test("every page opens with a heading and its own title", async () => {
  await open("home");
  for (const r of ROUTES) {
    await go(r);
    if (!main().querySelector("h1")) throw new Error(`no h1 on #${r}`);
    if (text().includes("صفحه پیدا نشد")) throw new Error(`#${r} is not found`);
    if (/undefined|NaN|\[object|null/.test(text())) throw new Error(`bad value on #${r}`);
  }
});
/* #aqsat is left out: it only exists while the instalment module is on */
test("every internal link leads to a page", async () => {
  await open("home");
  const seen = new Set(["home", "aqsat"]), queue = ["home"];
  while (queue.length) {
    const r = queue.shift();
    await go(r);
    if (text().includes("صفحه پیدا نشد")) throw new Error(`dead link #${r}`);
    for (const a of doc().querySelectorAll("a[href^='#']")) {
      const h = a.getAttribute("href").slice(1);
      if (h && !seen.has(h)) {
        seen.add(h);
        queue.push(h);
      }
    }
  }
  if (seen.size < 60) throw new Error(`only ${seen.size} pages reached`);
});
test("no page scrolls sideways and no image is broken", async () => {
  await open("home");
  for (const r of ROUTES) {
    await go(r);
    const el = doc().documentElement;
    if (el.scrollWidth > el.clientWidth + 1) throw new Error(`#${r} is ${el.scrollWidth - el.clientWidth}px too wide`);
    for (const img of main().querySelectorAll("img")) {
      if (img.complete && !img.naturalWidth) throw new Error(`broken image ${img.src}`);
    }
  }
});
test("unknown pages show the not-found page", async () => {
  await open("home");
  for (const r of ["nope", "p-nope", "c-nope", "blog-nope", "c-toString"]) {
    await go(r);
    see("صفحه پیدا نشد");
  }
});
test("log in, edit profile, log out", async () => {
  await open("home");
  await login();
  see("هنوز سفارشی ندارید");
  await go("profile");
  await fill("نام و نام خانوادگی", "<b>علی</b>");
  await fill("شهر", "سایر شهرها");
  await click("ذخیره");
  see("نام شهر را وارد کنید");
  await fill("نام شهر", "اصفهان");
  await fill("کد پستی", "123");
  await click("ذخیره");
  see("کد پستی ۱۰ رقم است");
  await fill("کد پستی", "۷۱۸۷۶۶۷۱۳۹");
  await click("ذخیره");
  see("مشخصات ذخیره شد");
  if (!isSmall()) see("<b>علی</b>"); // phones do not show the account name
  await click("خروج از حساب");
  see("ورود یا ثبت‌نام");
});
test("buy as a guest, pay in parts, follow and cancel the order", async () => {
  await open("home");
  await buy("s26ultra");
  await go("checkout");
  await fill("شماره موبایل", "+98 912 111 2233");
  await click("ارسال کد تأیید");
  await enterCode();
  await toPayment();
  see("پرداخت در ۲ مرحله");
  await click("پرداخت ۴");
  see("مرحله ۱ از ۲");
  await click("پرداخت ناموفق");
  see("پرداخت ناموفق بود");
  await click("پرداخت موفق");
  see("۲ از ۲");
  await click("پرداخت موفق");
  see("سفارش شما ثبت شد", "DH-");
  await click("جزئیات و رهگیری سفارش");
  see("علی تست", "آماده‌سازی");
  await click("رفتن به مرحله بعد");
  await click("لغو سفارش");
  await click("بله، لغو شود");
  see("به کیف پول برگشت");
  await go("wallet");
  if (balance().startsWith("۰")) throw new Error("no refund in the wallet");
});
test("leaving the gateway after the first part refunds it", async () => {
  await open("home");
  await login();
  await buy("s26ultra");
  await toPayment();
  await click("پرداخت ۴");
  await click("پرداخت موفق");
  await click("انصراف و بازگشت");
  see("به کیف پول برگشت");
  await go("wallet");
  equal(balance(), "۴۰۰٬۰۰۰٬۰۰۰ تومان", "wallet");
});
test("top up the wallet and pay with it", async () => {
  await open("home");
  await login();
  await go("wallet");
  await click("پرداخت و شارژ");
  see("مبلغی بین");
  await fill("مبلغ", "۵٬۰۰۰٬۰۰۰");
  await click("پرداخت و شارژ");
  await click("پرداخت موفق");
  equal(balance(), "۵٬۰۰۰٬۰۰۰ تومان", "wallet");
  await buy("nokia105");
  await toPayment();
  await click("کیف پول دنا همراه");
  await click("از کیف پول");
  see("سفارش شما ثبت شد");
  await go("account");
  see("DH-");
});
test("pay by instalments when the module is on", async () => {
  await open("home", "&bnpl=1");
  await login();
  await buy("s26ultra");
  await toPayment();
  await click("خرید اقساطی", main());
  await click("۱۸ ماه");
  await click("ادامه در سرویس اعتباری");
  see("سرویس اعتباری آزمایشی");
  await click("تأیید اعتبار");
  await click("جزئیات و رهگیری سفارش");
  see("برنامه اقساط");
  equal(main().querySelectorAll("tbody tr").length, 18, "instalments");
  await go("aqsat");
  see("خرید اقساطی");
  await open("home", "&bnpl=0");
  await go("aqsat");
  see("صفحه پیدا نشد");
});
test("sample account: orders, return request, reorder, tracking", async () => {
  await demo();
  equal(main().querySelectorAll("a[href^='#order-']").length, 5, "orders");
  see("تحویل شد", "لغو شده", "تحویل به پست", "آماده‌سازی");
  const done = [...main().querySelectorAll("a[href^='#order-']")].find((a) => text(a).includes("تحویل شد"));
  const code = done.getAttribute("href").slice(7);
  done.click();
  await wait(90);
  await click("درخواست بازگشت کالا");
  await fill("ایراد کالا", "خش روی صفحه");
  await click("ثبت درخواست");
  see("خش روی صفحه");
  await click("خرید دوباره");
  see("سبد خرید");
  await go("account");
  await go("profile");
  await click("خروج از حساب");
  await fill("کد سفارش", "DH-000000");
  doc().querySelector("#track-mobile").value = "09120000000";
  await click("رهگیری");
  see("پیدا نشد");
  await fill("کد سفارش", "DH-" + code);
  await click("رهگیری");
  see("کاربر نمونه");
});
test("compare up to three phones", async () => {
  await open("home");
  for (const id of ["s26ultra", "a57", "motog35", "nokia105"]) {
    await go("p-" + id);
    await click("مقایسه", main().querySelector(".gallery-actions"));
  }
  see("حداکثر سه گوشی");
  await go("compare");
  equal(main().querySelectorAll("thead a").length, 3, "phones");
  const before = main().querySelectorAll("tbody tr").length;
  await click("فقط تفاوت‌ها");
  if (main().querySelectorAll("tbody tr").length >= before) throw new Error("the differences switch hides nothing");
  main().querySelector("thead button").click();
  await wait(90);
  equal(main().querySelectorAll("thead a").length, 2, "phones after removing one");
});
test("write a review, ask a question, set an alert", async () => {
  await open("home");
  await login();
  await go("p-a57");
  const before = text(main().querySelector("#reviews .review-summary p"));
  const review = main().querySelector("#reviews textarea");
  review.value = "<i>عالی</i>";
  await click("ثبت نظر");
  see("امتیاز خود را");
  main().querySelectorAll("#reviews form .stars button")[3].click();
  await click("ثبت نظر");
  see("<i>عالی</i>");
  if (text(main().querySelector("#reviews .review-summary p")) === before) {
    throw new Error("review count did not change");
  }
  main().querySelector("#questions textarea").value = "ضدآب است؟";
  await click("ارسال پرسش");
  see("ضدآب است؟");
  await click("اطلاع از تغییر قیمت");
  await click("خبرم کن");
  await go("alerts");
  see("ضدآب است؟", "<i>عالی</i>", "موجودی و تغییر قیمت");
  while ([...main().querySelectorAll(".account-body button")].length) {
    main().querySelector(".account-body button").click();
    await wait(60);
  }
  notSee("ضدآب است؟");
});
test("partner panel: request, approval, bulk order", async () => {
  await open("hamkar");
  await fill("نام و نام خانوادگی", "رضا");
  await fill("نام فروشگاه", "موبایل رضا");
  await fill("موبایل", "09121112233");
  await click("ارسال درخواست");
  see("در انتظار تأیید");
  await click("تأیید حساب");
  const q = main().querySelector("tbody input:not([disabled])");
  q.value = "10";
  q.dispatchEvent(new Event("input", { bubbles: true }));
  see("۱۰ دستگاه");
  await click("ثبت سفارش عمده");
  see("تأیید پیش‌فاکتور", "موبایل رضا");
  await go("hamkar");
  see("سفارش‌های عمده من");
});
test("search: results page, single hit, nothing found", async () => {
  await open("home");
  const type = async (q) => {
    const small = !visible(doc().querySelector("#search-input"));
    if (small) await click("جستجو");
    const box = doc().querySelector(small ? "#sheet [data-input=search]" : "#search-input");
    box.value = q;
    box.dispatchEvent(new Event("input", { bubbles: true }));
    box.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    await wait(120);
  };
  await type("سامسونگ");
  see("نتایج «سامسونگ»");
  await type("ایرپاد");
  see("AirPods");
  await type("<img src=x>");
  see("نتیجه‌ای پیدا نشد");
  equal(main().querySelectorAll("img[src=x]").length, 0, "injected images");
});
test("category filters and sorting", async () => {
  await open("c-watch");
  const n = main().querySelectorAll(".product-card").length;
  await click("سامسونگ", main());
  if (main().querySelectorAll(".product-card").length >= n) throw new Error("the brand filter does nothing");
  await click("همه برندها");
  await click("ارزان‌ترین");
  if (!text(main().querySelector(".product-card")).includes("Z20")) throw new Error("cheapest item is not first");
  await go("phones");
  await click("ارزان‌ترین", main());
  if (!text(main().querySelector(".product-card")).includes("نوکیا")) throw new Error("cheapest phone is not first");
});
test("favourites and IMEI checker", async () => {
  await open("home");
  for (const id of ["a57", "x1362"]) {
    await go("p-" + id);
    main().querySelector(".gallery-actions button").click();
    await wait(60);
  }
  await go("wish");
  equal(main().querySelectorAll(".product-card").length, 2, "favourites");
  await go("regguide");
  await fill("شناسه IMEI", "490154203237518");
  await click("بررسی شماره");
  see("شماره درست است");
  await fill("شناسه IMEI", "490154203237519");
  await click("بررسی شماره");
  see("معتبر نیست");
});
test("data survives a reload and damaged data does not break the page", async () => {
  await demo();
  await open("account");
  if (!isSmall()) see("کاربر نمونه");
  for (const bad of ["{", "[]", "null", '{"orders":[{}]}', '{"cur":"0912","orders":5,"reviews":null}']) {
    for (const k of Object.keys(localStorage)) if (k.startsWith("dh-")) localStorage.setItem(k, bad);
    await open("account");
    if (!main().querySelector("h1, h2")) throw new Error(`page is empty with ${bad}`);
    await go("p-a57");
    if (!main().querySelector("h1")) throw new Error(`product is empty with ${bad}`);
  }
});

/* ---------- runner ---------- */
const backup = Object.entries(localStorage).filter(([k]) => k.startsWith("dh-"));
const reset = () =>
  Object.keys(localStorage).filter((k) => k.startsWith("dh-")).forEach((k) => localStorage.removeItem(k));
const results = [];
const only = params.get("only");
for (const { name, run } of tests) {
  if (only && !name.includes(only)) continue;
  const li = document.getElementById("out").appendChild(document.createElement("li"));
  li.textContent = name;
  frame.src = "about:blank";
  await wait(30);
  reset();
  errors.length = 0;
  let error = "";
  try {
    await run();
  } catch (e) {
    error = e.message;
  }
  if (errors.length) error += " | page error: " + errors.join("; ");
  results.push({ name, error });
  li.className = error ? "bad" : "ok";
  if (error) li.textContent += ": " + error;
}
frame.src = "about:blank";
await wait(30);
reset();
backup.forEach(([k, v]) => localStorage.setItem(k, v));
const failed = results.filter((r) => r.error);
document.getElementById("sum").textContent = `${results.length - failed.length} passed, ${failed.length} failed`;
window.smokeResults = { passed: results.length - failed.length, failed };
