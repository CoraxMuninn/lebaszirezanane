import {
  ShieldAlert,
  ShieldCheck,
  Award,
  Headset,
  type LucideIcon,
} from "lucide-react";

const BADGES: { icon: LucideIcon; title: string; desc: string }[] = [
  {
    icon: ShieldAlert,
    title: "ارسال محرمانه",
    desc: "جدیدترین شیک و تخفیف‌ها | ارسال به سراسر کشور",
  },
  {
    icon: ShieldCheck,
    title: "کیفیت تضمینی",
    desc: "استفاده از بهترین متریال با تضمین کیفیت",
  },
  {
    icon: Award,
    title: "پرداخت امن",
    desc: "با درگاه‌های معتبر بانکی با خیال راحت خرید کنید",
  },
  {
    icon: Headset,
    title: "پشتیبانی ۲۴/۷",
    desc: "در تمام روزهای هفته پاسخگوی شما هستیم",
  },
];

/**
 * Trust / reassurance badge row. Each badge is a `trust-card`: a soft lift,
 * rose-gold border wash and a gentle icon ring on hover (GPU-friendly:
 * transform / shadow / color only — zero layout shift).
 */
export default function TrustBadges() {
  return (
    <section
      className="bg-rose-200/60 border-y border-[#ECE7E3] py-14 md:py-16 text-right w-full"
      dir="rtl"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
          {BADGES.map((badge, idx) => {
            const Icon = badge.icon;
            return (
              <div
                key={idx}
                className="trust-card group flex flex-col items-center text-center space-y-2.5 bg-white border border-[#ECE7E3] sharp-corners p-5 sm:p-6"
              >
                <div className="trust-card-icon p-4 bg-[#FAF8F6] text-[#D9A8A0] border border-[#ECE7E3] rounded-full w-fit">
                  <Icon size={24} strokeWidth={1.75} aria-hidden="true" />
                </div>
                <h3 className="font-bold text-xs sm:text-sm text-[#1A1A1A]">
                  {badge.title}
                </h3>
                <p className="text-[10px] sm:text-xs text-[#6F6F6F] font-light max-w-45 leading-relaxed">
                  {badge.desc}
                </p>
                <span className="trust-card-line" aria-hidden="true" />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
