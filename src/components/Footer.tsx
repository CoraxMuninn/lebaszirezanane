"use client";

import React from "react";
import Link from "next/link";
import {
  Instagram,
  Youtube,
  Send,
  ShieldCheck,
  Truck,
  RefreshCw,
  Award,
  CreditCard,
  ChevronLeft,
  Copyright,
} from "lucide-react";

/** Small uppercase eyebrow heading used at the top of each footer column. */
function FooterColumnTitle({ children }: { children: React.ReactNode }) {
  return (
    <h4 className="mb-4 border-r-2 border-[#D9A8A0] pr-2.5 text-xs font-bold uppercase tracking-wider text-black">
      {children}
    </h4>
  );
}

/** Storefront navigation link with a subtle rose-gold chevron nudge on hover. */
function FooterLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <li>
      <Link
        href={href}
        className="group inline-flex items-center gap-1.5 text-[13px] font-light text-black transition-colors duration-200 hover:text-[#1A1A1A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9A8A0] focus-visible:ring-offset-1"
      >
        <ChevronLeft
          size={11}
          className="shrink-0 text-[#D9A8A0]/70 transition-transform duration-200 group-hover:-translate-x-0.5"
          aria-hidden="true"
        />
        <span>{children}</span>
      </Link>
    </li>
  );
}

/** Square social button that fills charcoal with a rose-gold icon on hover. */
function SocialIconButton({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      aria-label={label}
      title={label}
      className="flex size-10 items-center justify-center border border-[#ECE7E3] bg-white text-[#6F6F6F] sharp-corners transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-[#D9A8A0] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9A8A0] focus-visible:ring-offset-1"
    >
      {children}
    </a>
  );
}

const BENEFITS = [
  {
    icon: ShieldCheck,
    title: "تضمین ۱۰۰٪ اصالت و کیفیت",
    description: "تضمین متریال ضدحساسیت و بهداشتی",
  },
  {
    icon: RefreshCw,
    title: "۷ روز ضمانت بازگشت",
    description: "بازگشت و تعویض بی‌قید و شرط کالا",
  },
  {
    icon: Truck,
    title: "ارسال کاملاً محرمانه",
    description: "بسته‌بندی بدون نام محصول و برند",
  },
  {
    icon: Award,
    title: "پشتیبانی انحصاری ۲۴ ساعته",
    description: "پاسخگویی سریع در تلگرام و اینستاگرام",
  },
] as const;

const SHOPPING_LINKS = [
  { href: "/shop", label: "همه محصولات لباس زیر" },
  { href: "/shop?category=bras", label: "سوتین‌های توری و گیپور" },
  { href: "/shop?category=panties", label: "شورت‌های نخی ضد حساسیت" },
  { href: "/shop?sort=newest", label: "جدیدترین‌ها (New Arrivals)" },
  { href: "/shop?sort=featured", label: "محبوب‌ترین محصولات (Best Sellers)" },
] as const;

const SERVICE_LINKS = [
  { href: "/contact", label: "تماس با پشتیبانی فنی" },
  { href: "/size-guide", label: "راهنمای انتخاب سایز لباس زیر" },
  { href: "/privacy#return", label: "قوانین تعویض و بازگشت ۷ روزه" },
  { href: "/privacy#discreet", label: "ارسال دیسکریت و فاکتور محرمانه" },
  { href: "/privacy", label: "حریم خصوصی و داده‌های کاربری" },
] as const;

export default function Footer() {
  const currentYearPersian = "۱۴۰۵"; // Matching today's date of 2026 (1405 SH)

  return (
    <footer
      className="border-t border-[#ECE7E3] bg-rose-200/70 pt-10 text-white/80 sm:pt-12 lg:pt-16 "
      dir="rtl"
    >
      <div className="flex flex-col">
        {/* ── Trust / benefits strip ─────────────────────────────────── */}
        <section
          aria-label="مزایای خرید"
          className="grid grid-cols-2 px-4 sm:px-6 lg:px-30 gap-3 border-b border-[#ECE7E3] pb-8 sm:gap-4 lg:grid-cols-4 lg:gap-5 lg:pb-12"
        >
          {BENEFITS.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="benefit-card flex flex-col items-center border border-[#ECE7E3] bg-white p-3 text-center sharp-corners sm:p-4 lg:p-6"
            >
              <Icon
                size={30}
                className="mb-2 size-6 text-[#D9A8A0] lg:mb-3 lg:size-[30px]"
                aria-hidden="true"
              />
              <h4 className="text-xs font-semibold tracking-wide text-[#030303] sm:text-sm">
                {title}
              </h4>
              <p className="mt-1 text-[10px] font-light leading-relaxed text-[#030303] sm:text-xs lg:mt-1.5">
                {description}
              </p>
            </div>
          ))}
        </section>

        {/* ── Main columns ───────────────────────────────────────────── */}
        <section className="grid grid-cols-1 gap-x-8 gap-y-7 py-8 sm:grid-cols-2 lg:gap-y-10 lg:py-12 lg:grid-cols-[1.5fr_1fr_1fr_1.2fr] px-4 sm:px-6 lg:px-30">
          {/* Brand */}
          <div className="space-y-4 sm:col-span-2 lg:col-span-1">
            <div>
              <span className="block font-serif text-xl font-bold uppercase tracking-[0.18em] text-[#1A1A1A]">
                Lebaszirzanane
              </span>
              <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[0.35em] text-[#D9A8A0]">
                Online Lingerie Store
              </span>
            </div>
            <span className="block h-px w-12 bg-[#D9A8A0]" aria-hidden="true" />
            <p className="max-w-prose wrap-break-word text-justify text-[13px] font-light leading-7 text-[#030303]">
              کلوپ تخصصی و گالری لباس زیر زنانه Lebaszirzanane تجسمی از اصالت،
              زیبایی و آرامش است. ما با الهام از برترین برندهای فشن آیکون دنیا،
              کلکسیونی از بهداشتی‌ترین و باکیفیت‌ترین البسه زیر را برای شما
              فراهم ساخته‌ایم تا لذت راحتی بی‌حدومرز را تجربه کنید.
            </p>
          </div>

          {/* Shopping */}
          <nav aria-label="خرید و کلکسیون‌ها">
            <FooterColumnTitle>خرید و کلکسیون‌ها</FooterColumnTitle>
            <ul className="space-y-2.5 pr-1">
              {SHOPPING_LINKS.map(({ href, label }) => (
                <FooterLink key={href} href={href}>
                  {label}
                </FooterLink>
              ))}
            </ul>
          </nav>

          {/* Customer service */}
          <nav aria-label="خدمات مشتریان">
            <FooterColumnTitle>خدمات مشتریان</FooterColumnTitle>
            <ul className="space-y-2.5 pr-1">
              {SERVICE_LINKS.map(({ href, label }) => (
                <FooterLink key={href} href={href}>
                  {label}
                </FooterLink>
              ))}
            </ul>
          </nav>

          {/* Social, payments & trust */}
          <div className="space-y-5">
            <FooterColumnTitle>شبکه‌های اجتماعی و تاییده‌ها</FooterColumnTitle>

            <div className="flex items-center gap-3">
              <SocialIconButton
                href="https://instagram.com/lebaszirzanane"
                label="اینستاگرام"
              >
                <Instagram size={18} aria-hidden="true" />
              </SocialIconButton>
              <SocialIconButton
                href="https://youtube.com/@lebaszirzanane"
                label="یوتیوب"
              >
                <Youtube size={18} aria-hidden="true" />
              </SocialIconButton>
              <SocialIconButton
                href="https://t.me/lebaszirzanane"
                label="تلگرام"
              >
                <Send size={16} className="-rotate-45" aria-hidden="true" />
              </SocialIconButton>
            </div>

            <div className="space-y-2.5 border-t border-[#ECE7E3] pt-4">
              <span className="block text-[10px] font-medium uppercase text-black">
                روش‌های پرداخت امن:
              </span>
              <div className="flex flex-wrap gap-2">
                <div className="flex items-center gap-1.5 border border-[#ECE7E3] bg-white px-2.5 py-1.5 font-mono text-[11px] text-black sharp-corners transition-colors duration-200 hover:border-[#D9A8A0]">
                  <CreditCard
                    size={12}
                    className="text-[#D9A8A0]"
                    aria-hidden="true"
                  />
                  ZarinPal
                </div>
                <div className="flex items-center gap-1.5 border border-[#ECE7E3] bg-white px-2.5 py-1.5 font-mono text-[11px] text-black sharp-corners transition-colors duration-200 hover:border-[#D9A8A0]">
                  Shetab
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="flex h-14 w-14 items-center justify-center border border-[#ECE7E3] bg-white p-1 sharp-corners transition-colors duration-200 hover:border-[#D9A8A0]">
                <span className="text-center font-mono text-[8px] font-bold uppercase leading-3 text-black">
                  e-Namad approved
                </span>
              </div>
              <div className="flex h-14 w-14 items-center justify-center border border-[#ECE7E3] bg-white p-1 sharp-corners transition-colors duration-200 hover:border-[#D9A8A0]">
                <span className="text-center font-mono text-[8px] font-bold uppercase leading-3 text-black">
                  Samandehi certified
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* ── Bottom bar ─────────────────────────────────────────────── */}
        <div className="flex min-h-14 items-center justify-center border-t border-[#ECE7E3] bg-rose-400/60 px-3 py-3 mb-[calc(4.3rem+env(safe-area-inset-bottom))] sm:mb-0 text-[11px] font-semibold text-white sm:min-h-16 sm:px-5 sm:py-4 sm:pb-[calc(4.25rem+env(safe-area-inset-bottom))]  md:min-h-0 md:px-6 md:py-3 md:pb-3 md:text-[14px] lg:min-h-17 lg:px-8 lg:py-2">
          {" "}
          <p className="flex max-w-full items-center justify-center gap-1.5 text-center leading-6">
            {" "}
            <Copyright
              size={12}
              className="shrink-0"
              strokeWidth={2}
              aria-hidden="true"
            />
            <span>
              {currentYearPersian} لباس زیر زنانه (Lebaszirzanane). تمامی حقوق
              مادی و معنوی محفوظ است.
            </span>
          </p>{" "}
        </div>
      </div>
    </footer>
  );
}
