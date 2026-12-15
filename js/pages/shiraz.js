/** #shiraz: same-day delivery and pick-up from the shop. */
import { CallButton, FeatureList, PhoneNumber, SectionHead, WhatsappButton } from "../components/common.js";
import { nextDelivery } from "../lib/dates.js";
import { html, icon } from "../lib/html.js";

const STEPS = [
  ["cart", "سفارش آنلاین", "در مرحله ارسال، «تحویل حضوری از فروشگاه» را انتخاب کنید"],
  ["chat", "پیامک آماده‌بودن", "وقتی سفارش آماده شد، پیامک می‌گیرید"],
  ["store", "مراجعه و تحویل", "با کد سفارش و کارت ملی مراجعه کنید و گوشی را جلوی خودتان چک کنید"],
];

export function render() {
  const { word, date } = nextDelivery();
  return html`
    <div class="container">
      <div class="page-hero is-soft">
        <div>
          <h1>تحویل حضوری و ارسال همان روز در شیراز</h1>
          <p>دنا همراه در شیراز انبار و دفتر فروش دارد. سفارش‌های تا ساعت ۱۶ همان روز ارسال می‌شوند. اگر عجله دارید، حضوری تحویل بگیرید.</p>
          <div class="button-row">${CallButton(PhoneNumber())}${WhatsappButton("سلام، برای تحویل حضوری سؤال دارم")}</div>
        </div>
        <div class="panel address-panel">
          <h3>${icon("pin")} نشانی</h3>
          <p>فارس، شیراز، خیابان فرهنگ‌شهر (بلوار شهید رجایی)، جنب کوچه ۳۶ رجایی، ساختمان طبیعت، بلوک A، طبقه اول، واحد ۱۴</p>
          <p class="muted">بازرگانی سانا سپهر ایرانیان، کد پستی <span class="ltr">۷۱۸۷۶۶۷۱۳۹</span></p>
          <p><b class="in-stock">ارسال ${word}: ${date}</b></p>
        </div>
      </div>
      <section class="section">${SectionHead("تحویل حضوری در سه قدم")}${FeatureList(STEPS, "three")}</section>
    </div>
  `;
}
