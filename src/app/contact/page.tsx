"use client";
import Image from "next/image";

import React, { useState } from "react";
import { Phone, MapPin, CheckCircle, Store, LifeBuoy } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/ui/form-field";

export default function ContactPage() {
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !message) return;
    setFormSubmitted(true);
    setName("");
    setPhone("");
    setMessage("");
  };

  const PHONE_NUMBER = "09223583442";
  const telHref = `tel:${PHONE_NUMBER}`;
  const ADDRESS = "تهران، بازار بزرگ، بازار عباس‌آباد، سرای ثانویه، پلاک ۱۲";

  return (
    <div
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-12 text-right font-light"
      dir="rtl"
    >
      {/* Page Header */}
      <div className="text-center mb-14 md:mb-16">
        <h1 className="text-3xl sm:text-4xl font-light text-[#1A1A1A] mt-2 font-serif">
          تماس با پشتیبانی
        </h1>
        <div className="w-12 h-[1px] bg-[#D9A8A0] mx-auto mt-3"></div>
      </div>

      {/* Online-only notice */}
      <section className="bg-[#1A1A1A] text-white p-5 sm:p-6 sharp-corners mb-10 max-w-3xl mx-auto">
        <div className="flex items-start gap-3">
          <Store
            size={20}
            className="text-[#D9A8A0] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div>
            <h2 className="text-sm sm:text-base font-semibold font-serif mb-1">
              فروشگاه کاملاً آنلاین
            </h2>
            <p className="text-xs sm:text-sm text-[#FAF8F6]/90 leading-[2] font-light">
              فروشگاه ما فقط به صورت آنلاین فعالیت می‌کند و هیچ فروشگاه حضوری یا
              نمایشگاه فیزیکی ندارد. تمام خریدها از طریق همین وب‌سایت انجام
              می‌شود. برای پرسش درباره سایز، سفارش یا هر موضوع دیگر، لطفاً از
              راه‌های ارتباطی زیر استفاده کنید.
            </p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start mb-12 lg:mb-20">
        {/* LEFT SIDE: Contact Form (Span 7) */}
        <div className="lg:col-span-7 bg-rose-100/60 border border-[#ECE7E3] p-6 sm:p-8 sharp-corners shadow-sm space-y-6">
          <h2 className="text-lg font-semibold text-[#100f0f] border-r-2 border-[#D9A8A0] pr-2">
            ارسال پیام به پشتیبانی
          </h2>
          <p className="text-xs text-[#6F6F6F] leading-relaxed">
            سؤالات خود را درباره سایزبندی، جنس محصولات یا وضعیت پیگیری سفارش
            مطرح کنید. همکاران پشتیبانی ما پس از بررسی، از طریق اطلاعات تماس شما
            پاسخگو خواهند بود.
          </p>

          {formSubmitted ? (
            <div className="bg-green-50 border border-green-200 text-green-800 text-xs p-5 sharp-corners flex items-start gap-3 fade-in">
              <CheckCircle
                size={20}
                className="shrink-0 mt-0.5 text-green-600"
              />
              <div className="space-y-1.5">
                <span className="font-bold block">
                  پیام شما با موفقیت ثبت گردید!
                </span>
                <p className="leading-relaxed">
                  از ارتباط شما سپاسگزاریم. تیم پشتیبانی پیام شما را بررسی و از
                  طریق راه‌های ارتباطی که ثبت کرده‌اید با شما در تماس خواهد بود.
                </p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  id="contact-name"
                  label="نام و نام خانوادگی"
                  required
                >
                  {(f) => (
                    <Input
                      {...f}
                      size="large"
                      type="text"
                      required
                      autoComplete="name"
                      placeholder="مثال: سارا احمدی"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="outline-none focus:ring-0! focus:outline-none! focus-visible:outline-none! focus:border-0! focus-visible:ring-0! focus-visible:border-0! focus:shadow-md! focus:shadow-stone-300! focus:bg-white!"
                    />
                  )}
                </FormField>
                <FormField id="contact-phone" label="شماره تلفن همراه" required>
                  {(f) => (
                    <Input
                      {...f}
                      size="large"
                      type="tel"
                      inputMode="numeric"
                      required
                      autoComplete="tel"
                      placeholder="مثال: 09123456789"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="outline-none focus:ring-0! focus:outline-none! focus-visible:outline-none! focus:border-0! focus-visible:ring-0! focus-visible:border-0! focus:shadow-md! focus:shadow-stone-300! focus:bg-white!"
                    />
                  )}
                </FormField>
              </div>

              <FormField
                id="contact-message"
                label="متن پیام شما"
                required
                helper="هرچه جزئیات بیشتری بنویسید، پاسخ دقیق‌تری دریافت می‌کنید."
              >
                {(f) => (
                  <Textarea
                    {...f}
                    fieldSize="large"
                    required
                    rows={5}
                    placeholder="جزئیات درخواست یا ابهام سایز خود را به طور کامل بنویسید..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="outline-none focus:ring-0! focus:outline-none! focus-visible:outline-none! focus:border-0! focus-visible:ring-0! focus-visible:border-0! focus:shadow-md! focus:shadow-stone-300! focus:bg-white!"
                  />
                )}
              </FormField>

              <div>
                <button
                  type="submit"
                  className="bg-[#1A1A1A] text-white text-xs font-semibold px-8 py-3.5 sharp-corners hover:bg-[#D9A8A0] transition-colors cursor-pointer"
                >
                  ارسال پیام به پشتیبانی
                </button>
              </div>
            </form>
          )}
        </div>

        {/* RIGHT SIDE: Contact details (Span 5) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Contact info cards */}
          <div className="bg-rose-50/65 border border-[#ECE7E3] p-6 sharp-corners space-y-5 text-xs text-[#1A1A1A]">
            {/* Phone card */}
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-white border border-[#ECE7E3] text-[#D9A8A0] flex items-center justify-center sharp-corners shrink-0">
                <Phone size={18} aria-hidden="true" />
              </div>
              <div>
                <span className="font-semibold block">شماره تماس پشتیبانی</span>
                <a
                  href={telHref}
                  className="text-[#6F6F6F] mt-1 block font-mono text-sm hover:text-[#D9A8A0] transition-colors"
                >
                  {PHONE_NUMBER}
                </a>
              </div>
            </div>

            {/* Address card */}
            <div className="flex items-start gap-3 border-t border-[#ECE7E3] pt-4">
              <div className="w-10 h-10 bg-white border border-[#ECE7E3] text-[#D9A8A0] flex items-center justify-center sharp-corners shrink-0">
                <MapPin size={18} aria-hidden="true" />
              </div>
              <div>
                <span className="font-semibold block">دفتر مرکزی</span>
                <p className="text-[#6F6F6F] mt-1 leading-relaxed">{ADDRESS}</p>
              </div>
            </div>

            {/* Online-only note */}
            <div className="flex items-start gap-3 border-t border-[#ECE7E3] pt-4">
              <div className="w-10 h-10 bg-white border border-[#ECE7E3] text-[#D9A8A0] flex items-center justify-center sharp-corners shrink-0">
                <Store size={18} aria-hidden="true" />
              </div>
              <div>
                <span className="font-semibold block">
                  فروشگاه فقط به صورت آنلاین
                </span>
                <p className="text-[#6F6F6F] mt-1 leading-relaxed">
                  این آدرس تنها برای دفتر مرکزی و ارتباط با پشتیبانی است و
                  فروشگاه حضوری یا نمایشگاهی برای خرید حضوری ندارد.
                </p>
              </div>
            </div>

            {/* Support note */}
            <div className="flex items-start gap-3 border-t border-[#ECE7E3] pt-4">
              <div className="w-10 h-10 bg-white border border-[#ECE7E3] text-[#D9A8A0] flex items-center justify-center sharp-corners shrink-0">
                <LifeBuoy size={18} aria-hidden="true" />
              </div>
              <div>
                <span className="font-semibold block">
                  راه ارتباطی با پشتیبانی
                </span>
                <p className="text-[#6F6F6F] mt-1 leading-relaxed">
                  برای هرگونه سؤال، ثبت درخواست یا پیگیری سفارش، می‌توانید از
                  طریق شماره تماس یا فرم ارسال پیام در همین صفحه با ما در ارتباط
                  باشید.
                </p>
              </div>
            </div>
          </div>

          {/* Contact image */}
          <div className="h-56 bg-gray-100 border border-[#ECE7E3]/30 overflow-hidden sharp-corners shadow-sm relative">
            <Image
              src="/images/contact.jpg"
              alt="پشتیبانی فروشگاه آنلاین لباس زیر"
              fill
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
