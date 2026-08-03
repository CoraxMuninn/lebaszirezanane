"use client";

import React from "react";
import Link from "next/link";
import { useShop } from "../ShopContext";
import { HelpCircle, BookOpen, ExternalLink, ShieldCheck } from "lucide-react";

/**
 * E-E-A-T Buying Guide and FAQ Accordion Component for Category Landing Pages.
 *
 * Placed at the bottom of the page (below the Product Grid and Pagination)
 * so that the shopping experience remains primary while providing comprehensive,
 * expert-level Persian pre-purchase guidance and verified FAQs.
 */
export default function CategoryBuyingGuide() {
  const { activeCategoryContent: content } = useShop();

  if (!content) {
    return null;
  }

  return (
    <section
      aria-label="راهنمای تخصصی خرید و سوالات متداول"
      className="mt-16 md:mt-20 border-t-2 border-[#ECE7E3] pt-12 space-y-12 text-right"
      dir="rtl"
    >
      {/* Buying Guide Multi-Paragraph Section */}
      <div className="bg-[#FAF8F6] border border-[#ECE7E3] p-6 sm:p-8 md:p-10 sharp-corners shadow-sm space-y-6">
        <div className="flex items-center gap-2.5 border-b border-[#ECE7E3] pb-4">
          <BookOpen size={22} className="text-[#D9A8A0] shrink-0" aria-hidden="true" />
          <h2 className="text-lg sm:text-xl md:text-2xl font-serif font-light text-[#1A1A1A]">
            {content.buyingGuideTitle}
          </h2>
        </div>

        <div className="space-y-4 text-xs sm:text-sm text-[#1A1A1A] leading-[2.1] font-light text-justify">
          {content.buyingGuide.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>

        {/* E-E-A-T Guarantee Banner */}
        <div className="bg-white border border-[#ECE7E3]/70 p-4 sharp-corners flex items-center gap-3 text-xs text-[#6F6F6F]">
          <ShieldCheck size={18} className="text-[#D9A8A0] shrink-0" aria-hidden="true" />
          <span>
            تمامی محصولات این دسته‌بندی با تضمین اصالت الیاف، رعایت پروتکل‌های بهداشتی و ۷ روز ضمانت بازگشت (در صورت عدم باز شدن پلمپ بهداشتی) عرضه می‌شوند.
          </span>
        </div>

        {/* Contextual Internal Silo Links */}
        {content.internalLinks && content.internalLinks.length > 0 && (
          <div className="pt-4 border-t border-[#ECE7E3]/70">
            <h3 className="text-xs font-semibold text-[#1A1A1A] mb-3 flex items-center gap-1.5">
              <ExternalLink size={14} className="text-[#D9A8A0]" aria-hidden="true" />
              لینک‌های کاربردی و راهنماهای مرتبط:
            </h3>
            <div className="flex flex-wrap gap-2.5">
              {content.internalLinks.map((link, idx) => (
                <Link
                  key={idx}
                  href={link.href}
                  className="text-xs bg-white text-[#1A1A1A] px-3.5 py-2 border border-[#ECE7E3] hover:border-[#D9A8A0] transition-colors sharp-corners font-medium"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Real Customer FAQ Section */}
      {content.faqItems && content.faqItems.length > 0 && (
        <div className="space-y-6">
          <div className="flex items-center gap-2.5 border-b border-[#ECE7E3] pb-4">
            <HelpCircle size={22} className="text-[#D9A8A0] shrink-0" aria-hidden="true" />
            <h2 className="text-lg sm:text-xl font-serif font-light text-[#1A1A1A]">
              سوالات متداول خریداران
            </h2>
          </div>

          <div className="space-y-3 max-w-4xl">
            {content.faqItems.map((faq, idx) => (
              <details
                key={idx}
                className="group bg-white border border-[#ECE7E3] p-5 sharp-corners transition-shadow hover:shadow-sm"
              >
                <summary className="font-semibold text-xs sm:text-sm text-[#1A1A1A] cursor-pointer flex items-center justify-between gap-4 select-none">
                  <span>{faq.question}</span>
                  <span className="text-lg font-light text-[#D9A8A0] transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-xs sm:text-sm text-[#6F6F6F] leading-[2] pl-4 border-t border-[#ECE7E3]/60 pt-3 font-light">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
