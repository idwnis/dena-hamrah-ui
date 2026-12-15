/** Sample reviews, answers and the one-click sample account. Remove when real data exists. */

export const sampleReviews = [
  { rating: 5, authorName: "سارا م.", text: "بسته‌بندی سالم بود و همان روز رسید. رجیستری هم بدون مشکل انجام شده بود." },
  { rating: 4, authorName: "رضا ک.", text: "کیفیت خوبی دارد و قیمتش نسبت به بازار مناسب بود." },
  { rating: 5, authorName: "نگار ح.", text: "حضوری از فروشگاه تحویل گرفتم. همه‌چیز را جلوی خودم چک کردند." },
  { rating: 4, authorName: "امیر ت.", text: "راضی هستم. فقط کاش رنگ‌های بیشتری موجود بود." },
  { rating: 3, authorName: "مهدی ر.", text: "خود کالا خوب است، ارسال به شهر ما یک روز دیرتر رسید." },
  { rating: 5, authorName: "الهام ج.", text: "پیش از خرید در واتساپ راهنمایی‌ام کردند و انتخاب درستی بود." },
];

export const sampleAnswers = [
  { question: "ارسال به شهرهای دیگر چقدر طول می‌کشد؟", answer: "با پست پیشتاز معمولاً دو تا چهار روز کاری." },
  { question: "می‌توانم حضوری ببینم و بعد بخرم؟", answer: "بله، پیش از مراجعه تماس بگیرید تا موجودی را هماهنگ کنیم." },
  { question: "فاکتور رسمی می‌دهید؟", answer: "بله، فاکتور همراه کالا ارسال می‌شود." },
];

export const sampleAccount = {
  mobile: "09120000000",
  name: "کاربر نمونه",
  address: "خیابان زند، کوچه ۱۲، پلاک ۸",
  wallet: 25_000_000,
  question: { productId: "a57", text: "این مدل از شارژ سریع پشتیبانی می‌کند؟" },
  alertProductId: "motog35",
  /** Orders in different states, oldest first. `step` is the position in the order timeline. */
  orders: [
    { daysAgo: 40, step: 3, variantIds: ["pococ85-1"] },
    { daysAgo: 12, step: 0, variantIds: ["x1347-1"], cancelled: true },
    { daysAgo: 5, step: 3, variantIds: ["a57-1", "x1330-1"] },
    { daysAgo: 1, step: 2, variantIds: ["note17pro-1"], shipping: "post", city: "اصفهان" },
    { daysAgo: 0.1, step: 1, variantIds: ["iphone17pm-1"], instalmentMonths: 12 },
  ],
};
