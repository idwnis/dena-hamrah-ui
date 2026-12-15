import { PARTNER_PRICE_FACTOR, shop } from "../config.js";
import { filterBrands } from "../data/brands.js";
import { categories, categoryLink, isInTier, priceTiers, UNDER_70_TIER } from "../data/categories.js";
import { discountPercent, getProduct, isBrand, lowestPrice, phones } from "../lib/catalog.js";
import { nextDelivery } from "../lib/dates.js";
import { formatMillions, formatNumber, persianDigits } from "../lib/format.js";
import { $, $$, html, icon, smallIcon } from "../lib/html.js";
import { PhoneNumber, SectionHead, WhatsappButton } from "../components/common.js";
import { InstalmentCalculator } from "../components/instalment-calculator.js";
import { ProductRail } from "../components/product-rail.js";
import { instalmentsEnabled } from "../store/settings.js";

const SLIDE_SECONDS = 6;
const priceOf = (id) => lowestPrice(getProduct(id).variants);

/* ---------- hero ---------- */
const FlagshipSlide = () =>
  html`
    <div class="slide slide-flagship">
      <div class="slide-text">
        <span class="eyebrow">${smallIcon("shield")} رجیستر شده، ۱۸ ماه گارانتی شرکتی</span>
        <h2>گلکسی S26 اولترا</h2>
        <p>۲۵۶ گیگابایت، رم ۱۲ گیگابایت، دو سیم‌کارت، نسخه ویتنام. از واردکننده رسمی در شیراز.</p>
        <div class="slide-price">
          <b>${formatMillions(priceOf("s26ultra"))} تومان</b>
          ${instalmentsEnabled() && html`<span>یا ماهانه از ${formatMillions(priceOf("s26ultra") / 24)}</span>`}
        </div>
        <div class="slide-actions">
          <a class="btn primary" href="#p-s26ultra">مشاهده و خرید</a>
          ${instalmentsEnabled() && html`<a class="btn ghost" href="#aqsat">خرید اقساطی</a>`}
        </div>
      </div>
      <div class="slide-art"><img src="img/cut/s26ultra.webp" alt="گلکسی S26 اولترا"></div>
    </div>
  `;

const ShirazSlide = () =>
  html`
    <div class="slide slide-shiraz">
      <div class="slide-text">
        <span class="eyebrow">${smallIcon("bolt")} فقط در شیراز</span>
        <h2>امروز سفارش بده، امروز تحویل بگیر</h2>
        <p>سفارش‌های ثبت‌شده تا ساعت ۱۶ همان روز به دستتان می‌رسد. می‌توانید حضوری هم از فروشگاه تحویل بگیرید.</p>
        <div class="slide-actions">
          <a class="btn navy" href="#phones">خرید گوشی</a>
          <a class="btn white" href="#shiraz">تحویل حضوری</a>
        </div>
      </div>
      <div class="slide-art">
        <div class="phone-fan">
          <img src="img/cut/a57.webp" alt=""><img src="img/cut/note17pro.webp" alt=""><img src="img/cut/motog35.webp" alt="">
        </div>
        <span class="clock-badge"><span><b>۱۶:۰۰</b><br><small>مهلت سفارش امروز</small></span></span>
      </div>
    </div>
  `;

const InstalmentSlide = () =>
  html`
    <div class="slide slide-instalments">
      <div class="slide-text">
        <span class="eyebrow">${smallIcon("split")} خرید اقساطی</span>
        <h2>ردمی نوت ۱۷ پرو مکس، قسطی</h2>
        <p>۲۵۶ گیگابایت، 5G، نسخه گلوبال. قیمت را بین ۶ تا ۲۴ ماه تقسیم کنید.</p>
        <span class="monthly">ماهانه از <b>${formatMillions(priceOf("note17promax") / 24)}</b> تومان*</span>
        <div class="slide-actions">
          <a class="btn navy" href="#aqsat">محاسبه اقساط</a>
          <a class="btn outline" href="#p-note17promax">مشاهده گوشی</a>
        </div>
      </div>
      <div class="slide-art"><img src="img/cut/note17promax.webp" alt="ردمی نوت ۱۷ پرو مکس"></div>
    </div>
  `;

const Hero = () => {
  const slides = [FlagshipSlide(), ShirazSlide(), instalmentsEnabled() && InstalmentSlide()].filter(Boolean);
  return html`
    <div class="container hero-grid">
      <div class="slider">
        <div class="track" id="slider-track">${slides}</div>
        <div class="dots" id="slider-dots">
          ${slides.map((_, i) =>
            html`
              <button type="button" data-action="go-to-slide" data-index="${i}" aria-label="اسلاید ${formatNumber(
                i + 1,
              )}"
                class="${i === 0 && "is-active"}"></button>
            `
          )}
        </div>
      </div>
      <div class="mini-banners">
        <a class="mini-banner mini-motorola" href="#p-edge60">
          <h3>موتورولا Edge 60 Fusion</h3>
          <p>۲۵۶ گیگ، رم ۱۲، پک بزرگ با شارژر، ${formatMillions(priceOf("edge60"))}</p>
          <span class="link">خرید ${smallIcon("chev")}</span>
          <img src="img/cut/edge60.webp" alt="">
        </a>
        <a class="mini-banner mini-nokia" href="#p-nokia105">
          <h3>نوکیا 105c</h3>
          <p>گوشی ساده و بادوام، فقط ${formatMillions(priceOf("nokia105"))} تومان</p>
          <span class="link">خرید ${smallIcon("chev")}</span>
          <img src="img/cut/nokia105.webp" alt="">
        </a>
      </div>
    </div>
  `;
};

/* ---------- bands ---------- */
const TrustBar = () => {
  const items = [
    ["bolt", `ارسال ${nextDelivery().word} در شیراز`, "سفارش تا ساعت ۱۶"],
    ["shield", "تضمین رجیستری", "واردکننده رسمی، قابل استعلام در همتا"],
    ["return", "۷ روز ضمانت بازگشت", "در صورت ایراد فنی"],
    ["store", "تحویل حضوری", "از فروشگاه شیراز"],
  ];
  return html`
    <section class="section no-bottom-space">
      <div class="container">
        <div class="trust-bar">
          ${items.map(([iconName, title, text]) =>
            html`
              <div><span class="trust-icon">${icon(
                iconName,
              )}</span><span><b>${title}</b><span>${text}</span></span></div>
            `
          )}
        </div>
      </div>
    </section>
  `;
};

const CategoryTiles = () =>
  html`
    <section class="section">
      <div class="container">
        <div class="category-tiles">
          ${Object.entries(categories).map(([key, category]) =>
            html`
              <a class="category-tile" href="${categoryLink(key)}"><span class="line-icon">${category
                .icon}</span>${category.name}</a>
            `
          )}
        </div>
      </div>
    </section>
  `;

const DealOfTheDay = () => {
  const product = getProduct("iphone17pm");
  const [variant] = product.variants;
  return html`
    <section class="section no-top-space">
      <div class="container">
        <div class="deal">
          <div class="deal-image"><img src="img/cut/iphone17pm.webp" alt="آیفون ۱۷ پرو مکس نارنجی"></div>
          <div>
            <span class="deal-label">${smallIcon("clock")} پیشنهاد امروز</span>
            <h3>آیفون ۱۷ پرو مکس، ۲۵۶ گیگابایت</h3>
            <div class="deal-detail">ZAA، نات‌اکتیو و رجیستر شده، ${product.warranty}</div>
            <div class="deal-detail">رنگ نارنجی، موجود در انبار شیراز</div>
          </div>
          <div class="deal-price">
            <div class="countdown" id="deal-countdown"></div>
            <div><s>${formatNumber(variant.oldPrice)}</s><em>٪${formatNumber(discountPercent(variant))}</em></div>
            <b>${formatNumber(variant.price)} <small>تومان</small></b>
            <a class="btn primary" href="#p-iphone17pm">مشاهده و خرید</a>
          </div>
        </div>
      </div>
    </section>
  `;
};

const BannerPair = () =>
  html`
    <section class="section">
      <div class="container banner-pair">
        <a class="banner banner-redmi" href="#p-note17promax">
          <div>
            <h3>ردمی نوت ۱۷ پرو مکس</h3>
            <p>5G، ۲۵۶ گیگابایت، رم ۸ یا ۱۲، نسخه گلوبال</p>
            <span class="btn navy small">از ${formatMillions(priceOf("note17promax"))} تومان</span>
          </div>
          <div class="banner-image"><img src="img/cut/note17promax12.webp" alt=""></div>
        </a>
        <a class="banner banner-poco" href="#p-pococ85">
          <div>
            <h3>پوکو C85</h3>
            <p>۲۵۶ گیگابایت و رم ۸، صفحه بزرگ با قیمت اقتصادی</p>
            <span class="btn navy small">${formatMillions(priceOf("pococ85"))} تومان</span>
          </div>
          <div class="banner-image"><img src="img/cut/pococ85.webp" alt=""></div>
        </a>
      </div>
    </section>
  `;

const phonesInTier = (index) => phones.filter((p) => p.variants.some((v) => isInTier(v.price, index)));

const BudgetTiers = () =>
  html`
    <section class="section">
      <div class="container">
        ${SectionHead("گوشی به اندازه بودجه", "از اقتصادی تا پرچمدار")}
        <div class="budget-tiers">
          ${priceTiers.filter((t) => t.name).map((tier, i) =>
            html`
              <a class="budget-tier" href="#phones?tier=${i}">
                <span class="line-icon">${tier.icon}</span>
                <span class="budget-text">
                  <b>${tier.name}</b>
                  <small>${tier.range} تومان</small>
                  <span class="count">${formatNumber(phonesInTier(i).length)} مدل ${smallIcon("chev")}</span>
                </span>
              </a>
            `
          )}
        </div>
      </div>
    </section>
  `;

const BRAND_WORDMARKS = {
  apple: "APPLE",
  samsung: "SAMSUNG",
  xiaomi: "XIAOMI",
  poco: "POCO",
  motorola: "motorola",
  nokia: "NOKIA",
};
const Brands = () =>
  html`
    <section class="section">
      <div class="container">
        ${SectionHead("برندها")}
        <div class="brands">
          ${Object.entries(BRAND_WORDMARKS).map(([brand, wordmark]) =>
            html`
              <a class="brand-tile" href="#phones?brand=${brand}" aria-label="${filterBrands[brand]}">
                <span class="ltr">${wordmark}</span>
                <small>${formatNumber(phones.filter((p) => isBrand(p, brand)).length)} مدل</small>
              </a>
            `
          )}
        </div>
      </div>
    </section>
  `;

const RegistryHelp = () =>
  html`
    <section class="section" id="registry">
      <div class="container registry-help">
        <div>
          <h3>گوشی رجیستر شده بخرید، و خودتان استعلام بگیرید</h3>
          <p
            class="muted">دنا همراه واردکننده رسمی است و همه گوشی‌ها با تضمین رجیستری فروخته می‌شوند. بعد از خرید، شناسه (IMEI) را در سامانه همتا استعلام کنید. اگر گوشی رجیستر نبود، کامل پس گرفته می‌شود.</p>
          <div class="button-row">
            <a class="btn navy" href="https://hamta.ntsw.ir" target="_blank" rel="noopener">ورود به سامانه همتا</a>
            <a class="btn outline" href="#regguide">راهنمای کامل رجیستری</a>
          </div>
        </div>
        <div class="steps">
          <div>شماره <span class="code ltr">*#06#</span> را بگیرید تا IMEI گوشی نمایش داده شود.</div>
          <div>کد <span class="code ltr">*7777#</span> را بگیرید یا به سایت hamta.ntsw.ir بروید.</div>
          <div>IMEI را وارد کنید. وضعیت «رجیستر شده» باید نمایش داده شود.</div>
        </div>
      </div>
    </section>
  `;

const InstalmentBand = () =>
  html`
    <section class="section">
      <div class="container instalments-band">
        <div>
          <h3>خرید اقساطی گوشی</h3>
          <p>گوشی را امروز ببرید و مبلغ را بین ۶ تا ۲۴ ماه تقسیم کنید. ماشین‌حساب روبه‌رو برآورد ماهانه را نشان می‌دهد.</p>
          <a class="btn navy" href="#aqsat">شرایط خرید اقساطی</a>
        </div>
        ${InstalmentCalculator("home-calculator")}
      </div>
    </section>
  `;

const PRICE_SAMPLE_IDS = ["iphone17pm", "s26ultra", "a57", "note17promax", "redmi17"];
const PartnerBand = () =>
  html`
    <section class="section">
      <div class="container partner-band">
        <div>
          <h3>همکار هستید؟ قیمت عمده بگیرید</h3>
          <ul>
            <li>${smallIcon("check")} لیست قیمت روزانه برای مغازه‌داران و فروشندگان</li>
            <li>${smallIcon("check")} خرید سریع از لیست، بدون گشتن در سایت</li>
            <li>${smallIcon("check")} فاکتور رسمی واردکننده و ارسال به سراسر کشور</li>
          </ul>
          <a class="btn primary" href="#hamkar">درخواست پنل همکار</a>
        </div>
        <div class="price-sample">
          <div class="price-sample-head"><span>مدل</span><span>تکی</span><span>همکار</span></div>
          ${PRICE_SAMPLE_IDS.map((id) =>
            html`
              <div>
                <span>${getProduct(id).shortName}</span>
                <span>${formatMillions(priceOf(id))}</span>
                <span class="blur">${formatMillions(priceOf(id) * PARTNER_PRICE_FACTOR)}</span>
              </div>
            `
          )}
        </div>
      </div>
    </section>
  `;

const ShopBand = () => {
  const delivery = nextDelivery();
  return html`
    <section class="section">
      <div class="container shop-band">
        <div class="shop-info">
          <h3>فروشگاه دنا همراه در شیراز</h3>
          <p
            class="muted">گوشی را آنلاین سفارش دهید و «تحویل حضوری» را انتخاب کنید. پیامک آماده‌بودن سفارش را که گرفتید، با کد سفارش مراجعه کنید.</p>
          <div class="address-line">${icon("pin")}<span>${shop.address}</span></div>
          <div class="address-line">${icon("phone")}<a href="tel:${shop.phone}">${PhoneNumber()}</a></div>
          <div class="button-row">
            <a class="btn navy" href="#shiraz">جزئیات تحویل حضوری</a>
            ${WhatsappButton("سلام، درباره خرید حضوری سؤال دارم")}
          </div>
        </div>
        <div class="shop-timing">
          <span class="shop-timing-label">نزدیک‌ترین زمان ارسال در شیراز</span>
          <b class="shop-timing-date">${delivery.word}، ${delivery.date}</b>
          <ul class="shop-list">
            <li>${smallIcon("bolt")}<span>ارسال همان روز با پیک، برای سفارش‌های تا ساعت ۱۶</span></li>
            <li>${smallIcon("store")}<span>تحویل حضوری رایگان، پس از پیامک آماده‌بودن</span></li>
            <li>${smallIcon("truck")}<span>سایر شهرها با پست پیشتاز</span></li>
          </ul>
        </div>
      </div>
    </section>
  `;
};

/* ---------- page ---------- */
export const render = () =>
  html`
    <h1 class="sr-only">دنا همراه، فروشگاه اینترنتی موبایل در شیراز</h1>
    ${Hero()}
    ${TrustBar()}
    ${CategoryTiles()}
    ${DealOfTheDay()}
    ${ProductRail({
      id: "rail-samsung",
      title: "گوشی‌های سامسونگ",
      subtitle: "همه رجیستر شده با ۱۸ ماه گارانتی",
      products: phones.filter((p) => p.brand === "samsung"),
      moreLink: "#phones?brand=samsung",
    })}
    ${BannerPair()}
    ${ProductRail({
      id: "rail-xiaomi",
      title: "گوشی‌های شیائومی و پوکو",
      subtitle: "ردمی، ردمی نوت و پوکو با گارانتی شرکتی",
      products: phones.filter((p) => p.brand === "xiaomi"),
      moreLink: "#phones?brand=xiaomi",
    })}
    ${BudgetTiers()}
    ${ProductRail({
      id: "rail-under-70",
      title: "زیر ۷۰ میلیون تومان",
      subtitle: "گوشی‌های اقتصادی با گارانتی",
      products: phonesInTier(UNDER_70_TIER),
      moreLink: `#phones?tier=${UNDER_70_TIER}`,
    })}
    ${Brands()}
    ${RegistryHelp()}
    ${instalmentsEnabled() && InstalmentBand()}
    ${PartnerBand()}
    ${ShopBand()}
  `;

/** Time left until midnight. @returns {() => void} clean-up */
function mountCountdown() {
  const box = $("#deal-countdown");
  const tick = () => {
    const now = new Date();
    const midnight = new Date(now).setHours(24, 0, 0, 0);
    const seconds = Math.max(0, Math.floor((midnight - now) / 1000));
    const parts = [
      [Math.floor(seconds / 3600), "ساعت"],
      [Math.floor(seconds % 3600 / 60), "دقیقه"],
      [seconds % 60, "ثانیه"],
    ];
    box.innerHTML = html`${
      parts.map(([value, label]) =>
        html`<div><b>${persianDigits(String(value).padStart(2, "0"))}</b><small>${label}</small></div>`
      )
    }`;
  };
  tick();
  const timer = setInterval(tick, 1000);
  return () => clearInterval(timer);
}

const showSlide = (index) => {
  const slides = $$(".slide");
  $("#slider-track").scrollTo({ left: slides[index].offsetLeft - slides[0].offsetLeft, behavior: "smooth" });
};

/** Moves on by itself, except while hovered, out of view or with reduced motion. */
function mountSlider() {
  const track = $("#slider-track");
  const slides = $$(".slide");
  const dots = $$("#slider-dots button");
  let current = 0, isInView = true, isHovered = false;

  const slideObserver = new IntersectionObserver((entries) => {
    const entry = entries.find((e) => e.isIntersecting && e.intersectionRatio > 0.6);
    if (!entry) return;
    current = slides.indexOf(entry.target);
    dots.forEach((dot, i) => dot.classList.toggle("is-active", i === current));
  }, { root: track, threshold: [0.6] });
  slides.forEach((slide) => slideObserver.observe(slide));

  const viewObserver = new IntersectionObserver(([entry]) => (isInView = entry.intersectionRatio > 0.5), {
    threshold: [0, 0.5, 1],
  });
  viewObserver.observe(track);
  track.addEventListener("pointerenter", () => (isHovered = true));
  track.addEventListener("pointerleave", () => (isHovered = false));

  let timer;
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    timer = setInterval(() => {
      if (isInView && !isHovered && document.visibilityState === "visible") showSlide((current + 1) % slides.length);
    }, SLIDE_SECONDS * 1000);
  }
  return () => {
    clearInterval(timer);
    slideObserver.disconnect();
    viewObserver.disconnect();
  };
}

export function mount() {
  const cleanUps = [mountCountdown(), mountSlider()];
  return () => cleanUps.forEach((cleanUp) => cleanUp());
}

export const actions = { "go-to-slide": ({ dataset }) => showSlide(Number(dataset.index)) };
