/** #blog (list) and #blog-<key> (one article). In the real site the articles come from the CMS. */
import { Article } from "../../components/article.js";
import { Breadcrumb, SectionHead } from "../../components/common.js";
import { isInTier, priceTiers } from "../../data/categories.js";
import { fromWord, lowestPrice, phones } from "../../lib/catalog.js";
import { formatMillions } from "../../lib/format.js";
import { html, smallIcon } from "../../lib/html.js";
import { render as NotFound } from "../not-found.js";

const phonesOfTier = (tierIndex) =>
  html`
    <ul>
      ${phones.filter((p) => isInTier(lowestPrice(p.variants), tierIndex)).map((p) =>
        html`
          <li><a class="link" href="#p-${p.id}">${p.shortName}</a>، ${fromWord(p)}${formatMillions(
            lowestPrice(p.variants),
          )} تومان</li>
        `
      )}
    </ul>
  `;

const BudgetArticle = () =>
  html`
    <p>اول سقف بودجه را مشخص کنید، بعد حافظه و رم را. در هر بازه، مدلی با حافظه بیشتر معمولاً دیرتر شما را به فکر تعویض می‌اندازد.</p>
    ${priceTiers.map((tier, i) => tier.name && html`<h2>${tier.name}، ${tier.range} تومان</h2>${phonesOfTier(i)}`)}
    <p>دو گوشی چشمتان را گرفته؟ <a class="link" href="#compare">کنار هم مقایسه کنید</a>.</p>
  `;

const MemoryArticle = () =>
  html`
    <h2>حافظه داخلی</h2>
    <ul>
      <li><b>۶۴ گیگابایت:</b> برای تماس، پیام‌رسان و چند برنامه ضروری. با عکس و ویدیو زود پر می‌شود.</li>
      <li><b>۱۲۸ گیگابایت:</b> برای بیشتر کاربران کافی است.</li>
      <li><b>۲۵۶ گیگابایت:</b> اگر زیاد عکس و ویدیو می‌گیرید، بازی می‌کنید یا گوشی را چند سال نگه می‌دارید.</li>
    </ul>
    <h2>رم</h2>
    <p>رم بیشتر یعنی برنامه‌های بیشتری هم‌زمان باز می‌مانند. برای کار روزمره ۶ گیگابایت راه می‌اندازد. برای بازی و کار هم‌زمان، ۸ گیگابایت یا بیشتر انتخاب راحت‌تری است.</p>
    <div class="button-row">
      <a class="btn navy" href="#phones?storage=128">گوشی‌های ۱۲۸ گیگابایت</a>
      <a class="btn navy" href="#phones?storage=256">گوشی‌های ۲۵۶ گیگابایت</a>
    </div>
  `;

const CheckArticle = () =>
  html`
    <ol>
      <li>پلمب و سلامت جعبه را ببینید.</li>
      <li>مدل، رنگ و حافظه روی جعبه را با فاکتور مقایسه کنید.</li>
      <li>گوشی را روشن کنید و صفحه، دوربین، بلندگو و شارژ را امتحان کنید.</li>
      <li>شناسه IMEI گوشی را با جعبه مقایسه کنید.</li>
      <li>فاکتور و کارت گارانتی را بگیرید و نگه دارید.</li>
    </ol>
    <p>برای بررسی شناسه، <a class="link" href="#regguide">راهنمای رجیستری</a> را ببینید.</p>
  `;

const articles = {
  budget: {
    title: "با بودجه‌ام چه گوشی بخرم؟",
    lead: "چهار بازه قیمت و گوشی‌های هر کدام در دنا همراه.",
    Body: BudgetArticle,
  },
  memory: {
    title: "چقدر حافظه و رم لازم دارم؟",
    lead: "راهنمای ساده برای انتخاب بین ۶۴ تا ۲۵۶ گیگابایت.",
    Body: MemoryArticle,
  },
  check: {
    title: "هنگام تحویل گوشی چه چیزهایی را چک کنم؟",
    lead: "فهرست کوتاهی که پیش از رفتن پیک یا ترک فروشگاه مرور کنید.",
    Body: CheckArticle,
  },
};

const ArticleLink = (href, title, lead) =>
  html`<a href="${href}"><b>${title}</b><span>${lead}</span><span class="link">خواندن ${smallIcon("chev")}</span></a>`;

const ArticleList = () =>
  html`
    <div class="container">
      ${Breadcrumb(["وبلاگ"])}
      ${SectionHead("راهنمای خرید و وبلاگ", "کوتاه و کاربردی، برای انتخاب و تحویل مطمئن", "h1")}
      <div class="article-list">
        ${Object.entries(articles).map(([key, { title, lead }]) => ArticleLink(`#blog-${key}`, title, lead))}
        ${ArticleLink(
          "#regguide",
          "راهنمای رجیستری گوشی",
          "چطور با IMEI و سامانه همتا از رجیستر بودن گوشی مطمئن شویم.",
        )}
      </div>
    </div>
  `;

export function render(key) {
  if (key === undefined) return ArticleList();
  if (!Object.hasOwn(articles, key)) return NotFound();
  const { title, lead, Body } = articles[key];
  return Article({ title, lead, body: Body(), parent: ["وبلاگ", "#blog"] });
}
