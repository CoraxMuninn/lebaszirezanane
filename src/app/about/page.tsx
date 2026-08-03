import React from "react";
import Link from "next/link";
import {
  Store,
  Heart,
  ShieldCheck,
  Sparkles,
  ShoppingBag,
  LifeBuoy,
  Feather,
  Ruler,
  CheckCircle2,
} from "lucide-react";
import Image from "next/image";
import { serializeJsonLd } from "@/lib/articles";
import { SITE_CONFIG, absoluteSiteUrl } from "@/lib/siteConfig";

export const metadata = {
  title: "درباره ما - فروشگاه آنلاین لباس زیر زنانه Lebaszirzanane",
  description:
    "فروشگاه آنلاین تخصصی لباس زیر و پوشاک زیر زنانه؛ انتخاب دقیق و ارائه محصولات مناسب با نیازها، سلیقه و سبک زندگی بانوان ایرانی.",
};

/** A reusable info card used across the page. */
type LucideIcon = React.ComponentType<{ size?: number; className?: string }>;

function InfoCard({
  icon: Icon,
  title,
  children,
}: {
  icon: LucideIcon;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-rose-200/30 border border-[#ECE7E3] p-6 sm:p-7 sharp-corners shadow-sm space-y-3">
      <div className="w-11 h-11 bg-[#FAF8F6] border border-[#ECE7E3] text-[#D9A8A0] flex items-center justify-center sharp-corners">
        <Icon size={20} aria-hidden="true" />
      </div>
      <h3 className="text-sm font-semibold text-[#1A1A1A]">{title}</h3>
      <p className="text-xs sm:text-sm text-[#6F6F6F] leading-[2]">
        {children}
      </p>
    </div>
  );
}

export default function AboutPage() {
  const aboutPageSchema = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "درباره فروشگاه ما - لباس زیر زنانه Lebaszirzanane",
    description:
      "فروشگاه آنلاین تخصصی لباس زیر و پوشاک زیر زنانه؛ انتخاب دقیق و ارائه محصولات مناسب با نیازها، سلیقه و سبک زندگی بانوان ایرانی.",
    url: absoluteSiteUrl("/about"),
    mainEntity: {
      "@type": "Organization",
      "@id": `${SITE_CONFIG.url}/#organization`,
      name: "لباس زیر زنانه - Lebaszirzanane",
      url: SITE_CONFIG.url,
      logo: {
        "@type": "ImageObject",
        url: absoluteSiteUrl(SITE_CONFIG.defaultImage),
      },
      sameAs: [
        "https://instagram.com/lebaszirzanane",
        "https://t.me/lebaszirzanane",
        "https://youtube.com/@lebaszirzanane",
      ],
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(aboutPageSchema) }}
      />
      <div
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-12 text-right font-light"
        dir="rtl"
      >
      {/* Page Header */}
      <div className="text-center mb-14 md:mb-20">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-light text-[#1A1A1A] mt-2 font-serif leading-snug">
          درباره فروشگاه ما
        </h1>
        <div className="w-12 h-[1px] bg-[#D9A8A0] mx-auto mt-3"></div>
      </div>

      {/* Introduction / hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center mb-14 md:mb-20">
        <div className="lg:col-span-7 space-y-5 text-sm sm:text-base leading-relaxed text-justify text-[#1A1A1A]">
          <h2 className="text-xl sm:text-2xl font-light text-[#1A1A1A] font-serif leading-snug">
            یک فروشگاه آنلاین تخصصی، نه یک کارخانه و نه یک برند تولیدکننده
          </h2>
          <p>
            <strong className="font-semibold text-[#D9A8A0]">
              Lebaszirzanane
            </strong>{" "}
            یک <strong className="font-semibold">فروشگاه آنلاین</strong> تخصصی
            در حوزه لباس زیر و پوشاک زیر زنانه است. ما خودمان تولیدکننده نیستیم
            و محصولی را با برند اختصاصی خود نمی‌سازیم؛ در عوض با دقت، آگاهی و
            حساسیت بالا، بهترین و مناسب‌ترین محصولات بازار را برای بانوان ایرانی{" "}
            <strong className="font-medium">انتخاب و عرضه</strong> می‌کنیم.
          </p>
          <p>
            مأموریت ما ساده و روشن است: کمک به شما در انتخاب لباس زیری که واقعاً
            مناسب شما باشد. محصولی که با شخصیت، نیازها، سلیقه، راحتی و سبک
            زندگی‌تان هماهنگ است، نه فقط یک گزینه‌ای که در قفسه پیدا کرده‌ایم.
          </p>
          <p>
            ما در انتخاب هر محصول، توجه ویژه‌ای به{" "}
            <strong className="font-medium">
              نرمی پارچه، راحتی، کیفیت جنس، دوام، زیبایی و قابلیت استفاده روزانه
            </strong>{" "}
            داریم. باور ما این است که لباس زیر یک انتخاب شخصی مهم است که به
            راحتی، اعتماد به نفس و مراقبت از خود گره خورده است.
          </p>
          <div className="pt-2">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 bg-[#1A1A1A] text-white px-6 py-3.5 text-xs font-semibold hover:bg-[#D9A8A0] transition-colors sharp-corners"
            >
              مشاهده محصولات فروشگاه
              <ShoppingBag
                size={14}
                className="rotate-180"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
        <div className="lg:col-span-5 h-72 sm:h-96 lg:h-[460px] bg-[#FAF8F6] border border-[#ECE7E3]/40 sharp-corners overflow-hidden shadow-md relative">
          <Image
            src="/images/about.jpg"
            alt="فروشگاه آنلاین لباس زیر زنانه"
            fill
            sizes="(max-width: 1024px) 100vw, 42vw"
            className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
          />
        </div>
      </section>

      {/* Online-only notice */}
      <section className="bg-[#1A1A1A] text-white p-6 sm:p-8 sharp-corners mb-14 md:mb-20">
        <div className="flex items-start gap-3 max-w-3xl mx-auto">
          <Store
            size={22}
            className="text-[#D9A8A0] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div>
            <h2 className="text-base sm:text-lg font-semibold font-serif mb-2">
              کاملاً آنلاین؛ بدون فروشگاه فیزیکی
            </h2>
            <p className="text-xs sm:text-sm text-[#FAF8F6]/90 leading-[2] font-light">
              فروشگاه ما کاملاً به صورت آنلاین فعالیت می‌کند و هیچ شعبه، فروشگاه
              حضوری یا مکان خرید فیزیکی ندارد. تمام خریدها، انتخاب سایز، ثبت
              سفارش و پشتیبانی از طریق همین وب‌سایت انجام می‌شود. مرسوله سفارش
              شما نیز به صورت محرمانه به آدرس موردنظر ارسال خواهد شد.
            </p>
          </div>
        </div>
      </section>

      {/* Approach & philosophy */}
      <section className="mb-14 md:mb-20">
        <div className="text-center mb-8 md:mb-12">
          <h2 className="text-xl sm:text-2xl font-light text-[#1A1A1A] font-serif">
            رویکرد و فلسفه ما
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          <InfoCard icon={Heart} title="لباس زیر، یک انتخاب شخصی است">
            ما معتقدیم لباس زیر چیزی فراتر از یک پوشاک است؛ انتخابی مرتبط با
            راحتی، اعتماد به نفس و مراقبت از خود. به همین دلیل هدف ما این است که
            این انتخاب را برای شما آسان‌تر، امن‌تر و لذت‌بخش‌تر کنیم.
          </InfoCard>
          <InfoCard icon={Feather} title="راحتی و نرمی در اولویت">
            هنگام انتخاب محصولات، به نرمی پارچه، حس راحتی در طول روز و لطافت
            الیاف توجه ویژه‌ای داریم؛ چراکه لباس زیر اولین و نزدیک‌ترین لایه
            تماس با پوست است.
          </InfoCard>
          <InfoCard icon={Sparkles} title="توجه به سبک زندگی بانوان ایرانی">
            ما محصولات را با توجه به نیازها، سلیقه، راحتی و سبک زندگی بانوان
            ایرانی انتخاب می‌کنیم تا هر محصول نه فقط زیبا، بلکه واقعاً قابل
            استفاده و مناسب باشد.
          </InfoCard>
        </div>
      </section>

      {/* Product selection principles */}
      <section className="bg-rose-50/85 border border-[#ECE7E3] p-8 sm:p-12 sharp-corners mb-14 md:mb-20">
        <div className="text-center mb-8 md:mb-12">
          <h2 className="text-xl sm:text-2xl font-light text-[#1A1A1A] font-serif">
            اصول انتخاب محصول
          </h2>
        </div>
        <ul className="max-w-3xl mx-auto space-y-4">
          {[
            "انتخاب محصولاتی که از نظر جنس، دوخت و کیفیت پارچه قابل اعتماد باشند.",
            "توجه به تنوع سایز و مدل تا پاسخگوی نیازهای مختلف بانوان باشیم.",
            "اولویت دادن به راحتی و قابلیت استفاده روزانه در کنار زیبایی و ظرافت.",
            "ارزیابی دقیق محصولات پیش از عرضه تا تجربه خرید شما مطمئن باشد.",
            "انتخاب محصولات متناسب با سلیقه و سبک زندگی متنوع بانوان ایرانی.",
          ].map((item, i) => (
            <li
              key={i}
              className="flex items-start gap-3 text-sm sm:text-base text-[#1A1A1A] leading-[2]"
            >
              <CheckCircle2
                size={18}
                className="text-[#D9A8A0] shrink-0 mt-2"
                aria-hidden="true"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Quality, comfort, softness, fit */}
      <section className="mb-14 md:mb-20">
        <div className="text-center mb-8 md:mb-12">
          <h2 className="text-xl sm:text-2xl font-light text-[#1A1A1A] font-serif">
            کیفیت، راحتی، نرمی و تناسب
          </h2>
        </div>
        <div className="grid grid-cols-1  md:grid-cols-2 gap-6 md:gap-8">
          <InfoCard icon={ShieldCheck} title="کیفیت و دوام">
            ما محصولاتی را عرضه می‌کنیم که در استفاده روزمره دوام خوبی دارند و
            کیفیت پارچه و دوخت آن‌ها قابل اعتماد است؛ تا خریدی مطمئن و بادوام
            داشته باشید.
          </InfoCard>
          <InfoCard icon={Ruler} title="تناسب و سایز دقیق">
            با راهنمای سایز کامل و توضیحات دقیق هر محصول، به شما کمک می‌کنیم
            سایز درست را انتخاب کنید تا محصول انتخابی به خوبی با اندام شما
            هماهنگ باشد.
          </InfoCard>
          <InfoCard icon={Feather} title="نرمی و لطافت">
            نرمی الیاف و راحتی پارچه، معیار اصلی ما در انتخاب محصولات است؛ چراکه
            راحتی شما در طول روز مهم‌ترین اولویت ماست.
          </InfoCard>
          <InfoCard icon={Heart} title="زیبایی و ظرافت">
            در کنار راحتی، به زیبایی و ظرافت محصولات نیز توجه می‌کنیم تا انتخابی
            که می‌کنید هم راحت باشد و هم حس خوبی به شما بدهد.
          </InfoCard>
        </div>
      </section>

      {/* Online shopping experience */}
      <section className="bg-rose-50/85 border border-[#ECE7E3] p-8 sm:p-12 sharp-corners mb-14 md:mb-20">
        <div className="text-center mb-8 md:mb-12">
          <h2 className="text-xl sm:text-2xl font-light text-[#1A1A1A] font-serif">
            تجربه خرید آنلاین
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          <InfoCard icon={ShoppingBag} title="خرید آسان و سریع">
            از انتخاب محصول تا ثبت سفارش، همه چیز به صورت آنلاین و در چند مرحله
            ساده انجام می‌شود.
          </InfoCard>
          <InfoCard icon={Sparkles} title="انتخاب مطمئن">
            توضیحات کامل، راهنمای سایز و تصاویر شفاف به شما کمک می‌کند انتخابی
            آگاهانه و مطمئن داشته باشید.
          </InfoCard>
          <InfoCard icon={Store} title="ارسال محرمانه به سراسر کشور">
            سفارش شما با بسته‌بندی محرمانه و بدون درج نام محصول به آدرس موردنظر
            ارسال می‌شود.
          </InfoCard>
        </div>
      </section>

      {/* Customer trust & support */}
      <section className="mb-8">
        <div className="bg-[#1A1A1A] text-white p-8 sm:p-12 sharp-corners text-center space-y-5">
          <LifeBuoy
            size={28}
            className="mx-auto text-[#D9A8A0]"
            aria-hidden="true"
          />
          <h3 className="text-2xl sm:text-3xl font-light font-serif">
            اعتماد و پشتیبانی شما، دغدغه ماست
          </h3>
          <p className="text-sm text-[#FAF8F6]/85 max-w-xl mx-auto leading-[2] font-light">
            تیم پشتیبانی ما آماده پاسخگویی به سؤالات شما درباره سایز، جنس محصول،
            وضعیت سفارش و هر ابهام دیگری است تا تجربه‌ای راحت و مطمئن از خرید
            آنلاین داشته باشید. اطلاعات تماس را می‌توانید در صفحه{" "}
            <Link
              href="/contact"
              className="text-[#D9A8A0] underline underline-offset-4 hover:text-white transition-colors"
            >
              تماس با ما
            </Link>{" "}
            ببینید.
          </p>
          <div className="pt-2">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 bg-[#D9A8A0] text-[#1A1A1A] px-8 py-3.5 text-xs font-bold tracking-wider hover:bg-white transition-colors sharp-corners"
            >
              بازدید از فروشگاه
              <ShoppingBag size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
    </>
  );
}
