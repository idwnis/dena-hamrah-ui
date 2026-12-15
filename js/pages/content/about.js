/** #about */
import { Article } from "../../components/article.js";
import { CallButton, PhoneNumber, WhatsappButton } from "../../components/common.js";
import { html } from "../../lib/html.js";

export const render = () =>
  Article({
    title: "درباره دنا همراه",
    lead:
      "دنا همراه فروشگاه اینترنتی موبایل و لوازم دیجیتال، زیر نظر بازرگانی سانا سپهر ایرانیان، واردکننده رسمی موبایل در استان فارس است.",
    body: html`
      <p>کالا را مستقیم به مصرف‌کننده می‌فروشیم و تلاش می‌کنیم کالای اورجینال را با قیمت مناسب به سراسر ایران برسانیم.</p>
      <h2>به چه پایبندیم</h2>
      <ul>
        <li>تضمین اصالت کالا</li>
        <li>کالای باکیفیت از برندهای معتبر</li>
        <li>اطلاعات فنی کامل برای انتخاب بهتر</li>
        <li>مشاوره پیش از خرید و پشتیبانی تا تحویل کالا</li>
        <li>بدون پیش‌فروش و تحویل چندروزه</li>
      </ul>
      <h2>تماس با ما</h2>
      <p>شیراز، خیابان فرهنگ‌شهر (بلوار شهید رجایی)، جنب کوچه ۳۶، ساختمان طبیعت، بلوک A، طبقه اول، واحد ۱۴</p>
      <div class="button-row">
        ${CallButton(PhoneNumber())}${WhatsappButton(
          "سلام",
          "واتساپ",
        )}<a class="btn outline" href="#shiraz">تحویل حضوری</a></div>
    `,
  });
