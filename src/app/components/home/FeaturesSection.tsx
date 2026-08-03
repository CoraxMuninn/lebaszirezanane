import Image from "next/image";
/** Store craftsmanship / feature highlights section. */
export default function FeaturesSection() {
  return (
    <section
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-12 items-center w-full text-right"
      dir="rtl"
    >
      {/* Fabric detail image */}
      <div className="bg-[#FAF8F6] h-72 sm:h-96 md:h-112.5 overflow-hidden rounded-[20px] border border-[#ECE7E3]/30 shadow-sm relative group">
        <Image
          src="/images/about.jpg"
          alt="دوخت باکیفیت لباس زیر زنانه"
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-700"
        />
      </div>

      {/* Highlight content */}
      <div className="flex flex-col space-y-6">
        <span className="text-xs text-[#D9A8A0] tracking-widest font-bold uppercase block">
          CRAFTSMANSHIP
        </span>
        <h2 className="text-3xl font-light text-[#1A1A1A] leading-snug font-serif">
          الهام گرفته از هنر اصیل ایتالیایی و مدرنیته مینیمال
        </h2>
        <p className="text-xs sm:text-sm text-[#6F6F6F] leading-relaxed font-light text-justify">
          لباس زیر زنانه Lebaszirzanane تجسمی از تلفیق طرح‌های کلاسیک La Perla و
          خطوط مینیمال و ارگونومیک برند مدرن SKIMS است. ما معتقدیم اولین لایه از
          لباسی که هر روز بر تن می‌کنید، تعیین‌کننده حال روحی و میزان راحتی شما
          در تمام طول روز است.
        </p>
        <ul className="space-y-3.5 text-xs text-[#1A1A1A] font-semibold">
          <li className="flex items-center gap-2.5 justify-end">
            <span>
              طراحی مهندسی شده متناسب با ارگونومی و فیزیولوژی بدن خانم‌ها
            </span>
            <span className="w-1.5 h-1.5 bg-[#D9A8A0] rounded-full"></span>
          </li>
          <li className="flex items-center gap-2.5 justify-end">
            <span>
              دوخت دستی لبه‌ها جهت عدم تغییر شکل و افزایش طول عمر لباس باکیفیت
            </span>
            <span className="w-1.5 h-1.5 bg-[#D9A8A0] rounded-full"></span>
          </li>
          <li className="flex items-center gap-2.5 justify-end">
            <span>
              سایزبندی دقیق و علمی بر اساس استانداردهای بین‌المللی کاپ و بند
            </span>
            <span className="w-1.5 h-1.5 bg-[#D9A8A0] rounded-full"></span>
          </li>
        </ul>
      </div>
    </section>
  );
}
