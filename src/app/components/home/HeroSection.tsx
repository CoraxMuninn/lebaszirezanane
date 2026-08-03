import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Image from "next/image";

/** Full-bleed hero with CTA into the shop. */
export default function HeroSection() {
  return (
    <section className="relative min-h-[70svh] md:min-h-0 md:h-[90vh] flex items-center overflow-hidden -mt-15 md:-mt-32 py-20 md:py-0">
      {/* Background Image with soft gradient */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/images/hero/hero-4.jpg"
          alt="کلکسیون لباس زیر باکیفیت"
          fill
          priority
          sizes="100vw"
          className="w-full h-full object-cover object-center opacity-90 animate-fade-in"
        />
      </div>

      {/* Content Wrapper */}
      <div className="max-w-7xl mx-auto  px-4 sm:px-6 lg:px-8 w-full z-10 relative flex justify-start">
        <div className="max-w-2xl text-right flex flex-col space-y-8">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-medium leading-tight tracking-wide text-[#1A1A1A] font-serif">
            کلکسیون جدید
            <br />
            لباس زیر زنانه
          </h1>
          <p className="max-w-[20rem] md:max-w-lg text-sm font-medium leading-relaxed text-[#5A5A5A] text-start sm:text-sm md:text-md">
            مینیمال • راحت • باکیفیت. ارائه‌ای بی‌نظیر از ظرافت و سبکی متناسب با
            استانداردهای مد روز.
          </p>

          {/* Mobile-only: push the CTA button slightly lower; desktop unchanged. */}
          <div className="flex justify-center -translate-x-7 md:translate-x-0 translate-y-14 md:translate-y-0 md:justify-start">
            <Link
              href="/shop"
              className="inline-flex w-auto justify-center items-center gap-2 bg-[#1A1A1A] text-white px-8 py-4 min-h-12 text-xs font-semibold tracking-wider hover:bg-[#D9A8A0] transition-all duration-300 sharp-corners shadow-md hover:shadow-lg touch-press icon-nudge"
            >
              مشاهده محصولات
              <ArrowLeft size={14} className="mr-1 rotate-180" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
