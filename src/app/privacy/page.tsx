import React from "react";
import { RotateCcw, Truck, Lock, AlertCircle } from "lucide-react";
import Image from "next/image";

export const metadata = {
  title: "حریم خصوصی و قوانین بازگشت کالا - Lebaszirzanane",
  description: "ضمانت ۷ روز بازگشت بهداشتی مرسوله، قوانین ارسال محرمانه دیسکریت، و سیاست‌های حریم شخصی کاربران لباس زیر زنانه.",
};

export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 text-right font-light leading-relaxed text-[#1A1A1A]" dir="rtl">
      
      {/* Header */}
      <div className="text-center mb-16">
        <span className="text-xs text-[#D9A8A0] tracking-widest font-semibold uppercase block">POLICIES & SAFETY</span>
        <h1 className="text-3xl font-light text-[#1A1A1A] mt-2 font-serif">حریم خصوصی و تعهدات فروشگاه</h1>
        <div className="w-12 h-[1px] bg-[#D9A8A0] mx-auto mt-3"></div>
      </div>

      {/* Featured AI Image */}
      <div className="h-48 sm:h-64 md:h-80 bg-[#FAF8F6] border border-[#ECE7E3]/40 overflow-hidden sharp-corners mb-12 shadow-sm relative">
        <Image
          src="/images/privacy.jpg"
          alt="قوانین محرمانه و بهداشت کالا"
          fill
          sizes="(max-width: 1024px) 100vw, 60vw"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/10"></div>
      </div>

      {/* 1. Return and Exchange Policy */}
      <section id="return" className="mb-12 space-y-5">
        <h2 className="text-xl font-light font-serif text-[#1A1A1A] border-b border-[#ECE7E3] pb-2 flex items-center gap-2">
          <RotateCcw size={20} className="text-[#D9A8A0]" />
          شرایط بازگشت و تعویض کالا
        </h2>

        {/* Intro */}
        <div className="bg-[#FAF8F6] border border-[#ECE7E3]/60 p-5 sm:p-6 sharp-corners">
          <p className="text-xs sm:text-sm text-[#1A1A1A] leading-[2]">
            ما به عنوان فروشگاه آنلاین لباس زیر، اهمیت رضایت و آرامش شما را به خوبی درک می‌کنیم. از آنجا که
            لباس زیر یک کالای کاملاً <strong className="text-[#D9A8A0]">بهداشتی و شخصی</strong> است، برای
            محافظت از سلامت و بهداشت تمام مشتریان، بازگشت و تعویض تنها تحت شرایط مشخص زیر امکان‌پذیر است. لطفاً
            پیش از باز کردن بسته، این شرایط را به دقت مطالعه کنید.
          </p>
        </div>

        {/* Return window */}
        <div className="bg-white border border-[#ECE7E3] p-5 sm:p-6 sharp-corners shadow-sm">
          <h3 className="text-sm font-semibold text-[#1A1A1A] mb-3 flex items-center gap-2">
            <span className="w-7 h-7 bg-[#D9A8A0] text-white flex items-center justify-center rounded-full text-xs font-bold" aria-hidden="true">۱</span>
            مهلت اعلام بازگشت یا تعویض
          </h3>
          <p className="text-xs sm:text-sm text-[#6F6F6F] leading-[2]">
            خریدار گرامی می‌تواند تا <strong className="text-[#D9A8A0]">۷ روز</strong> پس از دریافت مرسوله،
            درخواست بازگشت یا تعویض خود را به پشتیبانی اعلام نماید. پس از گذشت این مهلت، امکان پذیرش درخواست
            بازگشت وجود نخواهد داشت.
          </p>
        </div>

        {/* Conditions */}
        <div className="bg-white border border-[#ECE7E3] p-5 sm:p-6 sharp-corners shadow-sm">
          <h3 className="text-sm font-semibold text-[#1A1A1A] mb-3 flex items-center gap-2">
            <span className="w-7 h-7 bg-[#D9A8A0] text-white flex items-center justify-center rounded-full text-xs font-bold" aria-hidden="true">۲</span>
            شرایط پذیرش کالا
          </h3>
          <p className="text-xs sm:text-sm text-[#6F6F6F] leading-[2] mb-4">
            بازگشت یا تعویض تنها در صورتی پذیرفته می‌شود که تمام موارد زیر رعایت شده باشد:
          </p>
          <ul className="space-y-2.5">
            {[
              "کالا استفاده نشده باشد.",
              "کالا پوشیده نشده باشد.",
              "کالا کاملاً تمیز و بدون استفاده باقی مانده باشد.",
              "بسته‌بندی اصلی، برچسب‌ها، لیبل‌ها و متعلقات همراه کالا حفظ شده باشد.",
              "کالا هیچ نشانه‌ای از استفاده، شست‌وشو، آسیب، بو، لکه یا تغییر نداشته باشد.",
            ].map((item, i) => (
              <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#1A1A1A] leading-[1.9]">
                <span className="w-5 h-5 bg-[#FAF8F6] border border-[#ECE7E3] text-[#D9A8A0] flex items-center justify-center rounded-full text-[10px] shrink-0 mt-0.5" aria-hidden="true">
                  ✓
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Important hygiene note */}
        <div className="bg-[#1A1A1A] text-white p-5 sm:p-6 sharp-corners">
          <div className="flex items-start gap-3">
            <AlertCircle size={20} className="text-[#D9A8A0] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h3 className="text-sm font-semibold mb-1.5">نکته مهم درباره بهداشت کالا</h3>
              <p className="text-xs sm:text-sm text-[#FAF8F6]/90 leading-[2] font-light">
                به دلیل ماهیت بهداشتی و شخصی لباس زیر، به منظور حفظ سلامت تمام مشتریان، کالایی که پوشیده، شسته،
                استفاده یا از حالت اولیه خارج شده باشد، قابلیت بازگشت یا تعویض ندارد. از شما خواهشمندیم هنگام
                امتحان کالا به این نکات بهداشتی توجه فرمایید.
              </p>
            </div>
          </div>
        </div>

        {/* Return process */}
        <div className="bg-white border border-[#ECE7E3] p-5 sm:p-6 sharp-corners shadow-sm">
          <h3 className="text-sm font-semibold text-[#1A1A1A] mb-3 flex items-center gap-2">
            <span className="w-7 h-7 bg-[#D9A8A0] text-white flex items-center justify-center rounded-full text-xs font-bold" aria-hidden="true">۳</span>
            مراحل ثبت درخواست بازگشت
          </h3>
          <ul className="list-decimal pr-6 space-y-2 text-xs sm:text-sm text-[#6F6F6F] leading-[2]">
            <li>در مهلت ۷ روزه، از طریق صفحه تماس یا شماره پشتیبانی، درخواست بازگشت یا تعویض خود را اعلام کنید.</li>
            <li>شماره سفارش و دلیل بازگشت را همراه داشته باشید تا پشتیبانی شما را راهنمایی کند.</li>
            <li>پس از تأیید شرایط بهداشتی کالا توسط پشتیبانی، مراحل ارسال کالای بازگشتی به شما اعلام می‌شود.</li>
            <li>پس از بررسی و تأیید نهایی کالا، فرآیند بازگشت وجه یا ارسال کالای جایگزین انجام می‌شود.</li>
          </ul>
        </div>

        <p className="text-[10px] text-[#6F6F6F] font-light leading-relaxed">
          این شرایط با هدف محافظت از بهداشت و حقوق تمام مشتریان تدوین شده است. لطفاً پیش از ثبت سفارش، راهنمای
          سایز را مطالعه کنید تا خریدی مطمئن و بدون نیاز به بازگشت داشته باشید.
        </p>
      </section>

      {/* 2. Order Privacy & Discreet Shipping Policy (Section 18) */}
      <section id="discreet" className="mb-12 space-y-4">
        <h2 className="text-xl font-light font-serif text-[#1A1A1A] border-b border-[#ECE7E3] pb-2 flex items-center gap-2">
          <Truck size={20} className="text-[#D9A8A0]" />
          ارسال دیسکریت و بسته‌بندی کاملاً محرمانه
        </h2>
        <p className="text-xs sm:text-sm text-[#6F6F6F] leading-relaxed">
          ما درک می‌کنیم که البسه شخصی فانتزی و خواب جزو خصوصی‌ترین خریدهای هر فرد است. یکی از ارکان و اصول کلیدی برند ما، پایبندی تمام‌قد به حریم شخصی مشتریان است:
        </p>
        <ul className="list-disc pr-6 space-y-2 text-xs sm:text-sm text-[#1A1A1A]">
          <li><strong>جعبه و پاکت بیرون:</strong> کلیه مرسولات ارسالی در پوشش جعبه‌ای محکم کرافت قهوه‌ای یا پاکت نود ضخیم تیره مات قرار می‌گیرند. هیچگونه برچسب تجاری، کلمه «لباس زیر»، عکس محصول یا لوگوی به خصوصی که نشان‌دهنده محتویات درون بسته باشد روی جعبه چسبانده نخواهد شد.</li>
          <li><strong>اطلاعیه پیامکی:</strong> کلیه پیامک‌های رهگیری و ثبت سفارش فاقد کلمات حساس مربوط به نوع البسه بوده و تنها حاوی متن عمومی «سفارش شما با موفقیت صادر شد» می‌باشند.</li>
          <li><strong>فاکتور چاپی محرمانه:</strong> در صورتی که در برگه نهایی فاکتور گزینه «فاکتور محرمانه» را انتخاب کنید، تمام اقلام فاکتور با عنوان عمومی «پوشاک یا البسه معمولی زنانه» چاپ و تعبیه خواهد شد تا حریم خصوصی شما نزد پیک‌ها، پست‌چی یا اعضای خانواده کاملاً محفوظ بماند.</li>
        </ul>
      </section>

      {/* 3. Secure and Data Handling Policy */}
      <section className="mb-12 space-y-4">
        <h2 className="text-xl font-light font-serif text-[#1A1A1A] border-b border-[#ECE7E3] pb-2 flex items-center gap-2">
          <Lock size={20} className="text-[#D9A8A0]" />
          امنیت داده‌ها و قوانین حریم شخصی
        </h2>
        <p className="text-xs sm:text-sm text-[#6F6F6F] leading-relaxed">
          شماره تلفن همراه شما، آدرس ثبت شده، و سبد خریدهای شما به عنوان حساس‌ترین اسرار تجاری کلوپ ما تلقی شده و به صورت تمام رمزگذاری شده در سرورهای ما نگهداری می‌شوند. ما متعهد می‌شویم این داده‌ها را به هیچ نهاد، سازمان ثالث یا شرکت‌های تبلیغاتی منتقل نخواهیم کرد. سیستم ورود بدون رمز عبور پیامکی (OTP) با انقضای کوتاه مدت، مانع از دسترسی هرگونه هکر یا شخص ثالث به تاریخچه خرید شما می‌شود.
        </p>
      </section>

      <div className="bg-[#FAF8F6] border border-[#ECE7E3] p-4 sharp-corners text-xs flex gap-2 items-center text-[#6F6F6F]">
        <AlertCircle size={16} className="text-[#D9A8A0] shrink-0" />
        <span>قوانین فوق به عنوان یک سند حقوقی فیمابین فروشگاه و کاربر تلقی شده و ثبت هرگونه سفارش به معنای تایید و قبولی کلیه مفاد فوق می‌باشد.</span>
      </div>

    </div>
  );
}
