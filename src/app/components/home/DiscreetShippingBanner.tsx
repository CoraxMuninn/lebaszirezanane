import { Truck } from "lucide-react";
import Image from "next/image";

/** Discreet-shipping reassurance banner. */
export default function DiscreetShippingBanner() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
      <div className="bg-rose-200/60 border-2 border-rose-300/40 p-8 sm:p-12 rounded-[20px] flex flex-col md:flex-row items-center justify-between gap-8 shadow-sm">
        {/* Left: Gift Box image */}
        <div className="w-full md:w-1/2 flex justify-center">
          <div
            className="
              relative
              w-full
              max-w-[520px]
              aspect-[16/9]
              rounded-[15px]
              overflow-hidden
              shadow-sm
              border
              border-[#ECE7E3]/60
              bg-white
            "
          >
            <Image
              src="/images/discreet-shipping.jpg"
              alt="بستهبندی کاملاً محرمانه و بدون درج نام محصول"
              fill
              sizes="
                (max-width: 640px) 95vw,
                (max-width: 1024px) 45vw,
                520px
              "
              className="object-cover"
            />
          </div>
        </div>

        {/* Right: Text and truck icon */}
        <div className="w-full md:w-1/2 text-right space-y-4">
          <div className="flex items-center justify-start gap-3">
            <div className="p-3 bg-white border border-[#ECE7E3] text-[#D9A8A0] rounded-full shadow-sm">
              <Truck size={24} />
            </div>

            <h3 className="text-2xl sm:text-3xl font-light text-[#1A1A1A] font-serif">
              ارسال کاملا محرمانه
            </h3>
          </div>

          <p className="text-xs sm:text-sm text-[#6F6F6F] font-light leading-relaxed pr-1">
            بدون درج نام محصول و عنوان دستهبندی روی بسته ارسالی؛ حریم خصوصی شما
            اولویت مطلق ماست.
          </p>
        </div>
      </div>
    </section>
  );
}
