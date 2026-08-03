import React from "react";
import Link from "next/link";
import {
  Ruler,
  HeartHandshake,
  ArrowUpDown,
  ShieldCheck,
  HelpCircle,
  CheckCircle2,
  Info,
  ChevronLeft,
  Sparkles,
} from "lucide-react";

import {
  UnderBustIllustration,
  BustIllustration,
  WaistHipIllustration,
} from "./components/MeasurementIllustration";
import { serializeJsonLd } from "@/lib/articles";
import { SITE_CONFIG, absoluteSiteUrl } from "@/lib/siteConfig";

export const metadata = {
  title: "راهنمای انتخاب سایز لباس زیر | Lebaszirzanane",
  description:
    "راهنمای جامع انتخاب سایز سوتین و شورت برای خرید دقیق؛ اندازه‌گیری صحیح زیر سینه، دور سینه، کمر و باسن با جدول سایزبندی حرفه‌ای.",
  keywords:
    "راهنمای سایز لباس زیر, انتخاب سایز سوتین, جدول سایز سوتین, اندازه‌گیری سوتین, سایز شورت, راهنمای سایز لباس زیر زنانه",
  alternates: {
    canonical: "https://lebaszirzanane.ir/size-guide",
  },
  openGraph: {
    title: "راهنمای انتخاب سایز لباس زیر | Lebaszirzanane",
    description:
      "چگونه سایز دقیق سوتین و شورت خود را پیدا کنید؟ راهنمای تصویری و جدول سایزبندی دقیق.",
    url: "https://lebaszirzanane.ir/size-guide",
    images: [{ url: "/images/HeroImg.jpg", alt: "راهنمای سایز لباس زیر" }],
  },
};

function SectionDivider() {
  return (
    <div
      className="w-12 h-[1px] bg-[#D9A8A0] mx-auto my-8 md:my-12"
      aria-hidden="true"
    />
  );
}

function SectionHeading({
  number,
  eyebrow,
  title,
}: {
  number: string;
  eyebrow: string;
  title: string;
}) {
  return (
    <div className="text-center mb-8 md:mb-12">
      <span className="text-xs text-[#D9A8A0] tracking-[0.2em] font-semibold uppercase block mb-2">
        {eyebrow}
      </span>
      <h2 className="text-2xl sm:text-3xl md:text-4xl font-light text-[#1A1A1A] font-serif leading-snug">
        <span className="text-[#D9A8A0] font-normal">{number}.</span> {title}
      </h2>
    </div>
  );
}

export default function SizeGuidePage() {
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "خانه", item: SITE_CONFIG.url },
      {
        "@type": "ListItem",
        position: 2,
        name: "راهنمای انتخاب سایز",
        item: absoluteSiteUrl("/size-guide"),
      },
    ],
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "چگونه سایز کاپ سوتین را پیدا کنم؟",
        acceptedAnswer: {
          "@type": "Answer",
          text: "ابتدا دور زیر سینه و سپس دور پرحجم‌ترین قسمت سینه را اندازه‌گیری کنید. تفاوت این دو عدد، سایز کاپ شما را مشخص می‌کند (جدول تفاوت سایز کاپ در بخش ۰۲ را ببینید).",
        },
      },
      {
        "@type": "Question",
        name: "اگر بین دو سایز بودم، چه انتخابی کنم؟",
        acceptedAnswer: {
          "@type": "Answer",
          text: "در سوتین، اگر بین دو سایز بند بودید، سایز بزرگ‌تر را انتخاب کنید؛ بند همیشه قابل تنظیم است اما بند کوچک هرگز راحت نخواهد بود. برای کاپ، اگر بین دو سایز بودید، سایز بزرگ‌تر را انتخاب کنید تا از فشار روی بافت سینه جلوگیری شود.",
        },
      },
      {
        "@type": "Question",
        name: "چرا یک مدل با سایز همیشگی من متفاوت است؟",
        acceptedAnswer: {
          "@type": "Answer",
          text: "مدل‌های مختلف سوتین (مثلاً بالکونت، پوش‌آپ، ورزشی) هر کدام طراحی و الگوی متفاوتی دارند. همیشه به جدول سایز مخصوص همان مدل مراجعه کنید و در صورت امکان، هر دو سایز مجاور را برای مقایسه سفارش دهید.",
        },
      },
      {
        "@type": "Question",
        name: "چگونه بفهمم سوتین مناسب من نیست؟",
        acceptedAnswer: {
          "@type": "Answer",
          text: "نشانه‌های سایز اشتباه: بند به سمت بالا حرکت می‌کند، فنجان چروک دارد، بافت سینه از فنجان بیرون می‌زند، بند شانه درد ایجاد می‌کند، یا بند سوتین خط عمیق روی پوست می‌اندازد.",
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqSchema) }}
      />
      <div
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-14 text-right font-light leading-relaxed text-[#1A1A1A]"
        dir="rtl"
    >
      {/* Breadcrumbs */}
      <nav
        aria-label="مسیر صفحه"
        className="flex items-center gap-1.5 text-xs text-[#6F6F6F] mb-8 font-light"
      >
        <Link href="/" className="hover:text-[#D9A8A0] transition-colors">
          خانه
        </Link>
        <ChevronLeft
          size={12}
          className="rotate-180 text-gray-300"
          aria-hidden="true"
        />
        <span className="text-[#1A1A1A]">راهنمای سایز</span>
      </nav>

      {/* Hero Header */}
      <header className="text-center mb-14 md:mb-20">
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-light text-[#1A1A1A] font-serif leading-[1.15] mb-4">
          راهنمای انتخاب سایز
          <br />
          <span className="text-[#D9A8A0] font-normal">لباس زیر</span>
        </h1>
        <div
          className="w-12 h-[1px] bg-[#D9A8A0] mx-auto mb-5"
          aria-hidden="true"
        />
        <p className="text-sm sm:text-base text-[#6F6F6F] max-w-2xl mx-auto leading-loose font-light">
          انتخاب سایز دقیق، اولین گام برای تجربه راحتی، زیبایی و اعتماد به نفس
          در هر پوششی است. این راهنما شما را گام به گام همراهی می‌کند.
        </p>
      </header>

      {/* 1. Introduction */}
      <section aria-label="معرفی" className="mb-16 md:mb-24">
        <SectionHeading
          number="۰۱"
          eyebrow=""
          title="چرا سایز دقیق اهمیت دارد؟"
        />
        <div className="max-w-3xl mx-auto space-y-6 text-sm sm:text-base text-[#1A1A1A] leading-[2]">
          <p>
            لباس زیر، اولین لایه تماس بدن با پوشاک شماست؛ اگر این لایه به درستی
            انتخاب نشود، نه تنها راحتی روزانه شما مختل می‌شود، بلکه فرم طبیعی
            بدن و حتی اعتماد به نفس شما تحت تأثیر قرار می‌گیرد. سایز اشتباه
            می‌تواند باعث فشار روی شانه‌ها، ایجاد خط روی پوست، یا عدم حمایت کافی
            از بافت سینه شود.
          </p>
          <p>
            در برند{" "}
            <strong className="text-[#D9A8A0] font-medium">
              لباس زیر زنانه
            </strong>
            ، ما معتقدیم که هر بدن منحصر به فرد است و سایزبندی دقیق نه یک عدد
            خشک، بلکه یک هنر است که با اندازه‌گیری صحیح آغاز می‌شود. این راهنما
            به شما کمک می‌کند تا با اطمینان کامل، سایز دقیق سوتین و شورت خود را
            پیدا کنید.
          </p>
        </div>
      </section>

      <SectionDivider />

      {/* 2. How To Measure */}
      <section aria-label="چگونگی اندازه‌گیری" className="mb-16 md:mb-24">
        <SectionHeading
          number="۰۲"
          eyebrow=""
          title="چگونه اندازه‌گیری کنیم؟"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start mb-12">
          {/* Image */}
          <div className="lg:col-span-5 bg-[#FAF8F6] border border-[#ECE7E3] p-4 sm:p-6 sharp-corners shadow-sm">
            <UnderBustIllustration />
            <p className="text-xs text-[#6F6F6F] mt-3 text-center font-light">
              نوار اندازه‌گیری باید مستقیماً زیر سینه و کاملاً افقی قرار گیرد.
            </p>
          </div>
          {/* Text */}
          <div className="lg:col-span-7 space-y-6">
            <h3 className="text-xl font-light text-[#1A1A1A] font-serif flex items-center gap-2">
              <Ruler size={22} className="text-[#D9A8A0]" aria-hidden="true" />
              اندازه‌گیری زیر سینه (Band Size)
            </h3>
            <div className="bg-rose-100/60 border border-[#ECE7E3]/60 p-5 sharp-corners space-y-3 text-sm sm:text-base leading-[2.1]">
              <p>
                نوار اندازه‌گیری را مستقیماً زیر خط سینه قرار دهید؛ جایی که بند
                سوتین معمولاً می‌نشیند. نوار باید کاملاً افقی و موازی با زمین
                باشد و نه خیلی سفت و نه خیلی شل.
              </p>
              <ul className="list-none space-y-2">
                {[
                  "نوار را در خط مستقیم و بدون پیچ‌خوردگی نگه دارید.",
                  "عدد به دست آمده را به نزدیک‌ترین عدد گرد کنید (مثلاً ۷۳ → ۷۵).",
                  "این عدد همان سایز بند سوتین شماست (مثلاً ۷۵، ۸۰، ۸۵).",
                ].map((item, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-[#1A1A1A]"
                  >
                    <CheckCircle2
                      size={16}
                      className="text-[#D9A8A0] shrink-0 mt-1"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start mb-12">
          {/* Text */}
          <div className="lg:col-span-7 space-y-6 order-2 lg:order-1">
            <h3 className="text-xl font-light text-[#1A1A1A] font-serif flex items-center gap-2">
              <ArrowUpDown
                size={22}
                className="text-[#D9A8A0]"
                aria-hidden="true"
              />
              اندازه‌گیری دور سینه (Bust Size)
            </h3>
            <div className="bg-rose-100/60 border border-[#ECE7E3]/60 p-5 sharp-corners space-y-3 text-sm sm:text-base leading-[2.1]">
              <p>
                اندازه‌گیری را در پرحجم‌ترین قسمت سینه انجام دهید. نوار
                اندازه‌گیری باید از روی نوک سینه عبور کند و دوباره به نقطه شروع
                بازگردد. این عدد تفاوت بین دور سینه و زیر سینه را مشخص می‌کند و
                کاپ شما را تعیین می‌کند.
              </p>
              <ul className="list-none space-y-2">
                {[
                  "بدن خود را طبیعی نگه دارید؛ نفس عمیق بکشید و رها کنید.",
                  "نوار را محکم نکشید؛ باید راحت روی پوست قرار بگیرد.",
                  "تفاوت عدد دور سینه و زیر سینه = سایز کاپ (A، B، C، D).",
                ].map((item, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-[#1A1A1A]"
                  >
                    <CheckCircle2
                      size={16}
                      className="text-[#D9A8A0] shrink-0 mt-1"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          {/* Image */}
          <div className="lg:col-span-5 bg-[#FAF8F6] border border-[#ECE7E3] p-4 sm:p-6 sharp-corners shadow-sm order-1 lg:order-2">
            <BustIllustration />
            <p className="text-xs text-[#6F6F6F] mt-3 text-center font-light">
              اندازه‌گیری در پرحجم‌ترین نقطه سینه برای تعیین دقیق کاپ.
            </p>
          </div>
        </div>

        {/* Size difference table */}
        <div className="max-w-2xl mx-auto bg-rose-50/90 border border-[#ECE7E3] p-6 sm:p-8 sharp-corners shadow-sm">
          <h4 className="text-center text-sm font-semibold text-[#1A1A1A] mb-5 tracking-wider uppercase">
            جدول تفاوت سایز کاپ
          </h4>
          <table className="w-full text-xs sm:text-sm text-[#1A1A1A] border-collapse">
            <thead>
              <tr className="border-b border-[#ECE7E3]">
                <th className="text-right py-2.5 font-semibold text-[#D9A8A0]">
                  تفاوت (سانتی‌متر)
                </th>
                <th className="text-center py-2.5 font-semibold text-[#D9A8A0]">
                  سایز کاپ
                </th>
                <th className="text-left pl-6 py-2.5 font-semibold text-[#D9A8A0]">
                  توضیح
                </th>
              </tr>
            </thead>
            <tbody>
              {[
                { diff: "۱۰ تا ۱۲ سانتی‌متر", cup: "A", desc: "کاپ کوچک" },
                { diff: "۱۳ تا ۱۵ سانتی‌متر", cup: "B", desc: "کاپ متوسط" },
                { diff: "۱۶ تا ۱۸ سانتی‌متر", cup: "C", desc: "کاپ بزرگ" },
                {
                  diff: "۱۹ تا ۲۱ سانتی‌متر",
                  cup: "D",
                  desc: "کاپ بسیار بزرگ",
                },
              ].map((row, i) => (
                <tr
                  key={i}
                  className="border-b border-[#ECE7E3]/60 last:border-0 hover:bg-[#FAF8F6] transition-colors"
                >
                  <td className="py-2.5 text-[#6F6F6F]">{row.diff}</td>
                  <td className="py-2.5 text-center font-bold text-[#1A1A1A]">
                    {row.cup}
                  </td>
                  <td className="py-2.5 text-left pl-4 text-[#6F6F6F]">
                    {row.desc}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Measurement tips */}
        <div className="max-w-4xl mx-auto mt-8 space-y-4">
          <h4 className="text-sm font-semibold text-[#1A1A1A] tracking-wider uppercase">
            نکات کلیدی برای اندازه‌گیری دقیق
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                title: "با لباس نازک اندازه بگیرید",
                desc: "برای نتیجه دقیق، بهتر است با لباس زیر سبک و بدون لایه‌های ضخیم اندازه‌گیری کنید.",
              },
              {
                title: "نوار را کاملاً افقی نگه دارید",
                desc: "مطمئن شوید نوار اندازه‌گیری در خط مستقیم و موازی با زمین قرار دارد و پیچ‌خورده نیست.",
              },
              {
                title: "نه خیلی سفت، نه خیلی شل",
                desc: "نوار باید راحت روی پوست بنشیند و آن را فشرده نکند؛ سفت کشیدن نتیجه را کوچک نشان می‌دهد.",
              },
              {
                title: "آینه جلوی خود قرار دهید",
                desc: "با کمک آینه بررسی کنید که نوار در پشت و پهلوها نیز در جای درست و افقی قرار گرفته است.",
              },
              {
                title: "دو بار اندازه بگیرید",
                desc: "برای اطمینان، اندازه‌گیری را دوباره تکرار کنید و عدد نزدیک‌تر را مبنا قرار دهید.",
              },
              {
                title: "عدد را گرد کنید",
                desc: "عدد به دست آمده را به نزدیک‌ترین سایز استاندارد (مثلاً ۷۳ → ۷۵) گرد کنید.",
              },
            ].map((tip) => (
              <div
                key={tip.title}
                className="bg-[#FAF8F6] border border-[#ECE7E3]/60 p-4 sharp-corners"
              >
                <h5 className="text-xs font-semibold text-[#1A1A1A] mb-1">
                  {tip.title}
                </h5>
                <p className="text-xs text-[#6F6F6F] leading-[1.9]">
                  {tip.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <SectionDivider />

      {/* 3. Understanding Bra Sizes */}
      <section aria-label="درک سایزهای سوتین" className="mb-16 md:mb-24">
        <SectionHeading number="۰۳" eyebrow="" title="درک سایزهای سوتین" />

        <div className="max-w-4xl mx-auto space-y-8">
          <div className="bg-rose-100/70 border border-[#ECE7E3] p-6 sm:p-8 sharp-corners">
            <h3 className="text-xl font-light text-[#1A1A1A] font-serif mb-5">
              ساختار سایز سوتین
            </h3>
            <p className="text-sm sm:text-base leading-[2.1] mb-6">
              هر سایز سوتین از دو بخش تشکیل شده است: عدد بند (مثلاً ۷۵) و حرف
              کاپ (مثلاً B). این دو با هم یک سایز کامل را تشکیل می‌دهند؛ مثلاً{" "}
              <strong className="text-[#D9A8A0]">۷۵B</strong> به معنای بند ۷۵
              سانتی‌متری و کاپ متوسط است.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {[
                {
                  label: "۷۵",
                  title: "سایز بند",
                  desc: "دور زیر سینه به سانتی‌متر؛ عدد نزدیک به اندازه‌گیری شما.",
                },
                {
                  label: "B",
                  title: "سایز کاپ",
                  desc: "حجم و عمق فنجان سوتین بر اساس تفاوت دور سینه و زیر سینه.",
                },
                {
                  label: "۷۵B",
                  title: "سایز کامل",
                  desc: "ترکیب بند و کاپ که سایز دقیق شما را مشخص می‌کند.",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="bg-white border border-[#ECE7E3] p-5 sharp-corners text-center space-y-2 hover:border-[#D9A8A0] transition-colors"
                >
                  <span className="text-2xl font-light text-[#D9A8A0] font-serif block">
                    {item.label}
                  </span>
                  <h4 className="text-sm font-semibold text-[#1A1A1A]">
                    {item.title}
                  </h4>
                  <p className="text-xs text-[#6F6F6F] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Size examples table */}
          <div className="bg-white border border-[#ECE7E3] p-6 sm:p-8 sharp-corners shadow-sm">
            <h4 className="text-sm font-semibold text-[#1A1A1A] mb-5 tracking-wider uppercase text-center">
              نمونه سایزهای رایج
            </h4>
            <table className="w-full text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b-2 border-[#D9A8A0]/30">
                  <th className="text-right py-3 font-semibold text-[#1A1A1A]">
                    سایز
                  </th>
                  <th className="text-right py-3 font-semibold text-[#1A1A1A]">
                    توضیح
                  </th>
                </tr>
              </thead>
              <tbody>
                {[
                  {
                    size: "۷۰B",
                    desc: "بند کوچک‌تر (زیر سینه ~۷۰) با کاپ متوسط",
                  },
                  {
                    size: "۷۵B",
                    desc: "بند متوسط با کاپ متوسط — پرطرفدارترین سایز",
                  },
                  {
                    size: "۸۰C",
                    desc: "بند بزرگ‌تر با کاپ بزرگ — برای سینه‌های پرحجم",
                  },
                  {
                    size: "۸۵D",
                    desc: "بند بزرگ با کاپ بسیار بزرگ — حداکثر حمایت",
                  },
                ].map((row, i) => (
                  <tr
                    key={i}
                    className="border-b border-[#ECE7E3]/50 last:border-0"
                  >
                    <td className="py-3 font-bold text-[#D9A8A0]">
                      {row.size}
                    </td>
                    <td className="py-3 text-[#6F6F6F]">{row.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-[#1A1A1A] text-white p-6 sm:p-8 sharp-corners">
            <div className="flex items-start gap-3">
              <Info
                size={22}
                className="text-[#D9A8A0] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <h4 className="text-sm font-semibold mb-2">نکته حرفه‌ای</h4>
                <p className="text-xs sm:text-sm text-[#FAF8F6]/90 leading-[2.1] font-light">
                  دو نفر با سایز کاپ یکسان (مثلاً B) می‌توانند سایز بند متفاوتی
                  داشته باشند؛ مثلاً یکی ۷۰B و دیگری ۸۰B باشد. سایز کاپ فقط عمق
                  فنجان را نشان می‌دهد، نه حجم کلی سینه. به همین دلیل
                  اندازه‌گیری دقیق زیر سینه به همان اندازه اندازه‌گیری دور سینه
                  اهمیت دارد.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <SectionDivider />

      {/* 4. Choosing Correct Bra Size */}
      <section aria-label="انتخاب سایز مناسب" className="mb-16 md:mb-24">
        <SectionHeading
          number="۰۴"
          eyebrow=""
          title="انتخاب سایز مناسب سوتین"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-5xl mx-auto">
          {[
            {
              icon: HeartHandshake,
              title: "بند سفت = سایز بند اشتباه",
              desc: "اگر بند سوتین در طول روز به سمت بالا حرکت می‌کند یا روی پوست خط عمیق می‌اندازد، سایز بند شما احتمالاً کوچک است.",
            },
            {
              icon: ShieldCheck,
              title: "فنجان چروک‌دار = کاپ بزرگ",
              desc: "اگر پارچه فنجان به صورت چروک‌های اضافی دیده می‌شود، کاپ شما بزرگ‌تر از نیاز است و باید یک سایز کاپ پایین‌تر را امتحان کنید.",
            },
            {
              icon: Sparkles,
              title: "سرریز از فنجان = کاپ کوچک",
              desc: "اگر بافت سینه از بالای فنجان بیرون می‌زند یا فشار روی بافت ایجاد می‌شود، سایز کاپ شما کوچک است و باید بزرگ‌تر شود.",
            },
            {
              icon: ArrowUpDown,
              title: "فشار روی شانه = بررسی بند و بند شانه",
              desc: "درد شانه اغلب از بند سوتین ناشی می‌شود، نه بند شانه. بند باید ۸۰٪ حمایت را فراهم کند؛ بند شانه فقط ۲۰٪.",
            },
          ].map((tip) => (
            <div
              key={tip.title}
              className="bg-rose-100/70 border border-[#ECE7E3] p-6 sharp-corners shadow-sm hover:shadow-md transition-shadow group"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-[#FAF8F6] border border-[#ECE7E3] text-[#D9A8A0] flex items-center justify-center sharp-corners group-hover:border-[#D9A8A0] transition-colors">
                  <tip.icon size={18} aria-hidden="true" />
                </div>
                <h4 className="text-sm font-semibold text-[#1A1A1A]">
                  {tip.title}
                </h4>
              </div>
              <p className="text-xs sm:text-sm text-[#6F6F6F] leading-[2]">
                {tip.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      <SectionDivider />

      {/* 5. Panty Size Guide */}
      <section aria-label="راهنمای سایز شورت" className="mb-16 md:mb-24">
        <SectionHeading number="۰۵" eyebrow="" title="راهنمای سایز شورت" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start mb-10">
          {/* Illustration */}
          <div className="lg:col-span-5 bg-[#FAF8F6] border border-[#ECE7E3] p-4 sm:p-6 sharp-corners shadow-sm">
            <WaistHipIllustration />
            <p className="text-xs text-[#6F6F6F] mt-3 text-center font-light">
              اندازه‌گیری کمر در باریک‌ترین نقطه و باسن در پرحجم‌ترین نقطه.
            </p>
          </div>
          {/* Text */}
          <div className="lg:col-span-7 space-y-6">
            <h3 className="text-xl font-light text-[#1A1A1A] font-serif">
              چگونه سایز شورت خود را پیدا کنیم؟
            </h3>
            <div className="bg-rose-50 border border-[#ECE7E3]/60 p-5 sharp-corners space-y-3 text-sm sm:text-base leading-[2.1]">
              <p>
                سایز شورت به اندازه‌گیری دو نقطه اصلی بستگی دارد:{" "}
                <strong>کمر</strong> (باریک‌ترین قسمت بالای باسن) و{" "}
                <strong>باسن</strong> (پرحجم‌ترین قسمت). همیشه عدد بزرگ‌تر را
                مبنا قرار دهید.
              </p>
              <ul className="list-none space-y-2">
                {[
                  "کمر: نوار اندازه‌گیری را در باریک‌ترین نقطه بالای باسن قرار دهید.",
                  "باسن: نوار را در پرحجم‌ترین قسمت باسن بگذارید و مطمئن شوید افقی است.",
                  "عدد بزرگ‌تر را با جدول سایز مقایسه کنید تا سایز دقیق شورت را پیدا کنید.",
                ].map((item, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-[#1A1A1A]"
                  >
                    <CheckCircle2
                      size={16}
                      className="text-[#D9A8A0] shrink-0 mt-1"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Size table */}
        <div className="max-w-4xl mx-auto bg-rose-100/60 border border-[#ECE7E3] p-6 sm:p-8 sharp-corners shadow-sm">
          <h4 className="text-sm font-semibold text-[#1A1A1A] mb-6 tracking-wider uppercase text-center">
            جدول سایزبندی شورت
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b-2 border-[#D9A8A0]/30">
                  <th className="text-right py-3 font-semibold text-[#D9A8A0]">
                    سایز
                  </th>
                  <th className="text-center py-3 font-semibold text-[#D9A8A0]">
                    دور کمر
                  </th>
                  <th className="text-center py-3 font-semibold text-[#D9A8A0]">
                    دور باسن
                  </th>
                  <th className="text-right py-3 font-semibold text-[#D9A8A0]">
                    مناسب برای
                  </th>
                </tr>
              </thead>
              <tbody>
                {[
                  {
                    size: "XS",
                    waist: "۶۰ - ۶۴",
                    hip: "۸۴ - ۸۸",
                    fit: "اندام بسیار کوچک",
                  },
                  {
                    size: "S",
                    waist: "۶۵ - ۶۹",
                    hip: "۸۹ - ۹۳",
                    fit: "اندام کوچک",
                  },
                  {
                    size: "M",
                    waist: "۷۰ - ۷۴",
                    hip: "۹۴ - ۹۸",
                    fit: "اندام متوسط",
                  },
                  {
                    size: "L",
                    waist: "۷۵ - ۷۹",
                    hip: "۹۹ - ۱۰۳",
                    fit: "اندام بزرگ‌تر",
                  },
                  {
                    size: "XL",
                    waist: "۸۰ - ۸۴",
                    hip: "۱۰۴ - ۱۰۸",
                    fit: "اندام آزادتر",
                  },
                ].map((row, i) => (
                  <tr
                    key={i}
                    className="border-b border-[#ECE7E3]/50 last:border-0 hover:bg-[#FAF8F6] transition-colors"
                  >
                    <td className="py-3 font-bold text-[#1A1A1A]">
                      {row.size}
                    </td>
                    <td className="py-3 text-center text-[#6F6F6F]">
                      {row.waist}
                    </td>
                    <td className="py-3 text-center text-[#6F6F6F]">
                      {row.hip}
                    </td>
                    <td className="py-3 text-[#6F6F6F]">{row.fit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[10px] text-[#6F6F6F] mt-4 font-light">
            توجه: مقادیر بر حسب سانتی‌متر هستند و ممکن است بر اساس مدل و برند
            کمی متفاوت باشند.
          </p>
        </div>
      </section>

      <SectionDivider />

      {/* 6. Important Notes */}
      <section aria-label="نکات مهم" className="mb-16 md:mb-24">
        <SectionHeading number="۰۶" eyebrow="" title="نکات مهم" />

        <div className="max-w-4xl mx-auto space-y-5">
          <div className="bg-[#FAF8F6] border border-[#ECE7E3]/60 p-6 sharp-corners flex items-start gap-4 hover:border-[#D9A8A0]/40 transition-colors">
            <div className="w-10 h-10 bg-white border border-[#ECE7E3] text-[#D9A8A0] flex items-center justify-center sharp-corners shrink-0">
              <Info size={18} aria-hidden="true" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-[#1A1A1A] mb-1">
                سایز سوتین و شورت مستقل هستند
              </h4>
              <p className="text-xs sm:text-sm text-[#6F6F6F] leading-[2]">
                انتخاب سایز سوتین بر اساس اندازه‌گیری سینه و انتخاب سایز شورت بر
                اساس اندازه‌گیری باسن انجام می‌شود. به طور مثال، ممکن است شما
                سایز سوتین ۷۵C و سایز شورت M باشید؛ این کاملاً طبیعی است و
                نشان‌دهنده تناسب دقیق هر قسمت با اندام شماست.
              </p>
            </div>
          </div>

          <div className="bg-[#FAF8F6] border border-[#ECE7E3]/60 p-6 sharp-corners flex items-start gap-4 hover:border-[#D9A8A0]/40 transition-colors">
            <div className="w-10 h-10 bg-white border border-[#ECE7E3] text-[#D9A8A0] flex items-center justify-center sharp-corners shrink-0">
              <Ruler size={18} aria-hidden="true" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-[#1A1A1A] mb-1">
                مدل‌های مختلف، سایزبندی متفاوت
              </h4>
              <p className="text-xs sm:text-sm text-[#6F6F6F] leading-[2]">
                هر مدل سوتین (مثلاً فانتزی، ورزشی، گیپور یا نخی) ممکن است
                سایزبندی کمی متفاوت داشته باشد. همیشه به جدول سایز مخصوص همان
                مدل توجه کنید و در صورت تردید، یک سایز بزرگ‌تر را امتحان کنید.
              </p>
            </div>
          </div>

          <div className="bg-[#FAF8F6] border border-[#ECE7E3]/60 p-6 sharp-corners flex items-start gap-4 hover:border-[#D9A8A0]/40 transition-colors">
            <div className="w-10 h-10 bg-white border border-[#ECE7E3] text-[#D9A8A0] flex items-center justify-center sharp-corners shrink-0">
              <Sparkles size={18} aria-hidden="true" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-[#1A1A1A] mb-1">
                کشسانی پارچه و طراحی مدل
              </h4>
              <p className="text-xs sm:text-sm text-[#6F6F6F] leading-[2]">
                میزان کشسانی پارچه و نوع طراحی هر محصول بر نحوه نشستن آن روی بدن
                اثر می‌گذارد. مدل‌های کش‌دار ممکن است سایز منعطف‌تری داشته
                باشند، در حالی که پارچه‌های بدون کش باید دقیق‌تر انتخاب شوند. به
                درصد الیاف کشی (مثل اسپندکس) در توضیحات هر محصول توجه کنید.
              </p>
            </div>
          </div>
        </div>

        {/* Common mistakes */}
        <div className="max-w-4xl mx-auto mt-10">
          <h4 className="text-sm font-semibold text-[#1A1A1A] mb-5 tracking-wider uppercase">
            اشتباهات رایج در انتخاب سایز
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              {
                title: "اعتماد به سایز همیشگی برند قبلی",
                desc: "سایزبندی از برندی به برند دیگر متفاوت است؛ همیشه بر اساس اندازه‌گیری جدید، نه سایز قبلی، انتخاب کنید.",
              },
              {
                title: "اندازه‌گیری روی لباس ضخیم",
                desc: "لباس‌های ضخیم عدد اندازه‌گیری را بزرگ‌تر نشان می‌دهند و نتیجه را نادرست می‌کنند.",
              },
              {
                title: "کشیدن بیش از حد نوار",
                desc: "سفت کشیدن نوار، عدد کوچکی می‌دهد که باعث انتخاب سایز نامناسب و ناراحت می‌شود.",
              },
              {
                title: "نادیده گرفتن تفاوت بند و کاپ",
                desc: "سایز کاپ فقط عمق فنجان را نشان می‌دهد؛ تغییر سایز بند بدون تغییر کاپ، سایز صحیح را تغییر می‌دهد.",
              },
              {
                title: "انتخاب بر اساس فقط یک عدد",
                desc: "برای سوتین باید هم دور زیر سینه و هم دور سینه را اندازه بگیرید؛ تکیه بر یکی از آن‌ها ناقص است.",
              },
              {
                title: "فراموش کردن تغییرات بدن",
                desc: "وزن، دوره‌های فیزیولوژیک و تغییرات بدن می‌توانند سایز را تغییر دهند؛ هر چند وقت یک‌بار دوباره اندازه بگیرید.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="bg-rose-50/90  border border-[#ECE7E3] p-5 sharp-corners shadow-sm"
              >
                <h5 className="text-xs font-semibold text-[#1A1A1A] mb-1.5 flex items-center gap-2">
                  <Info
                    size={15}
                    className="text-[#D9A8A0] shrink-0"
                    aria-hidden="true"
                  />
                  {item.title}
                </h5>
                <p className="text-xs text-[#6F6F6F] leading-[1.9]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <SectionDivider />

      {/* 7. FAQ */}
      <section aria-label="سوالات متداول" className="mb-12 md:mb-16">
        <SectionHeading number="۰۷" eyebrow="" title="سوالات متداول" />

        <div className="max-w-3xl mx-auto space-y-4">
          {[
            {
              q: "چگونه سایز کاپ سوتین را پیدا کنم؟",
              a: "ابتدا دور زیر سینه و سپس دور پرحجم‌ترین قسمت سینه را اندازه‌گیری کنید. تفاوت این دو عدد، سایز کاپ شما را مشخص می‌کند (جدول تفاوت سایز کاپ در بخش ۰۲ را ببینید).",
            },
            {
              q: "اگر بین دو سایز بودم، چه انتخابی کنم؟",
              a: "در سوتین، اگر بین دو سایز بند بودید، سایز بزرگ‌تر را انتخاب کنید؛ بند همیشه قابل تنظیم است اما بند کوچک هرگز راحت نخواهد بود. برای کاپ، اگر بین دو سایز بودید، سایز بزرگ‌تر را انتخاب کنید تا از فشار روی بافت سینه جلوگیری شود.",
            },
            {
              q: "چرا یک مدل با سایز همیشگی من متفاوت است؟",
              a: "مدل‌های مختلف سوتین (مثلاً بالکونت، پوش‌آپ، ورزشی) هر کدام طراحی و الگوی متفاوتی دارند. همیشه به جدول سایز مخصوص همان مدل مراجعه کنید و در صورت امکان، هر دو سایز مجاور را برای مقایسه سفارش دهید.",
            },
            {
              q: "چگونه بفهمم سوتین مناسب من نیست؟",
              a: "نشانه‌های سایز اشتباه: بند به سمت بالا حرکت می‌کند، فنجان چروک دارد، بافت سینه از فنجان بیرون می‌زند، بند شانه درد ایجاد می‌کند، یا بند سوتین خط عمیق روی پوست می‌اندازد.",
            },
          ].map((faq, i) => (
            <div
              key={i}
              className="bg-rose-50/50  border border-[#ECE7E3] p-5 sm:p-6 sharp-corners shadow-sm hover:shadow-md transition-shadow"
            >
              <h4 className="text-sm sm:text-base font-semibold text-[#1A1A1A] mb-3 flex items-start gap-2.5">
                <HelpCircle
                  size={18}
                  className="text-[#D9A8A0] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                {faq.q}
              </h4>
              <p className="text-xs sm:text-sm text-[#6F6F6F] leading-[2] pl-7">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Support message for unsure customers */}
      <section aria-label="پیام پشتیبانی سایز" className="mb-12 md:mb-16">
        <div className="max-w-3xl mx-auto bg-[#FAF8F6] border border-[#ECE7E3] p-6 sm:p-8 sharp-corners shadow-sm">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-white border border-[#ECE7E3] text-[#D9A8A0] flex items-center justify-center sharp-corners shrink-0">
              <HeartHandshake size={18} aria-hidden="true" />
            </div>
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-[#1A1A1A]">
                هنوز از سایز خود مطمئن نیستید؟
              </h3>
              <p className="text-xs sm:text-sm text-[#6F6F6F] leading-[2]">
                اگر بین دو سایز مردد هستید یا در انتخاب سایز سوتین یا شورت خود
                مشکل دارید، نگران نباشید. تیم پشتیبانی ما آماده است تا با
                راهنمایی دقیق، به شما در انتخاب سایز مناسب کمک کند. می‌توانید از
                طریق صفحه{" "}
                <Link
                  href="/contact"
                  className="text-[#D9A8A0] underline underline-offset-4 hover:text-[#1A1A1A] transition-colors"
                >
                  تماس با ما
                </Link>{" "}
                سؤال خود را مطرح کنید یا در صورت نیاز، از خدمات تعویض و بازگشت
                کالا استفاده کنید.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Contextual Lingerie Category Navigation */}
      <section aria-label="دسته‌بندی‌های مرتبط" className="mb-12 md:mb-16">
        <SectionHeading
          number="۰۸"
          eyebrow=""
          title="خرید بر اساس دسته‌بندی"
        />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
          {[
            { name: "انواع سوتین", slug: "bras", desc: "سوتین فنردار، بدون فنر و توری" },
            { name: "انواع شورت", slug: "panties", desc: "شورت نخی، توری و لامبادا" },
            { name: "ست لباس زیر", slug: "lingerie-sets", desc: "ست‌های توری، ساتن و فانتزی" },
            { name: "لباس خواب", slug: "sleepwear", desc: "لباس خواب ساتن و روبدوشامبر" },
          ].map((cat) => (
            <Link
              key={cat.slug}
              href={`/shop/${cat.slug}`}
              className="bg-[#FAF8F6] border border-[#ECE7E3] p-5 sharp-corners text-center hover:border-[#D9A8A0] transition-colors flex flex-col items-center justify-center space-y-1 shadow-sm"
            >
              <span className="font-semibold text-sm text-[#1A1A1A]">{cat.name}</span>
              <span className="text-[11px] text-[#6F6F6F]">{cat.desc}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      <section aria-label="فراخوان" className="mb-8">
        <div className="bg-[#1A1A1A] text-white p-8 sm:p-12 sharp-corners text-center space-y-5">
          <Sparkles
            size={28}
            className="mx-auto text-[#D9A8A0]"
            aria-hidden="true"
          />
          <h3 className="text-2xl sm:text-3xl font-light font-serif">
            سایز دقیق خود را پیدا کردید؟
          </h3>
          <p className="text-sm text-[#FAF8F6]/80 max-w-xl mx-auto leading-[2] font-light">
            حالا با اطمینان کامل به فروشگاه ما مراجعه کنید و از کلکسیون لباس زیر
            زنانه با سایز دقیق خود لذت ببرید.
          </p>
          <div className="pt-2">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 bg-[#D9A8A0] text-[#1A1A1A] px-8 py-3.5 text-xs font-bold tracking-wider hover:bg-white transition-colors sharp-corners"
            >
              مشاهده محصولات
              <ChevronLeft
                size={14}
                className="rotate-180"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </section>
    </div>
    </>
  );
}
