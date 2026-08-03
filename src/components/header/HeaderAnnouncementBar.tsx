import React from "react";
import { Truck, PhoneCall } from "lucide-react";

/**
 * Top announcement strip of the desktop header stack. Purely presentational
 * (no state, no client APIs), so it stays a server component and ships zero
 * JavaScript.
 */
export default function HeaderAnnouncementBar() {
  return (
    <div className="w-full flex bg-rose-400 py-2 px-3  text-xs text-white font-medium items-center justify-between  z-50">
      <div className="flex gap-1">
        <PhoneCall size={17} className="text-stone-200" />
        <span>پاسخگویی ۲۴/۷ </span>
      </div>
      <div className="flex gap-1">
        <Truck size={17} className="text-stone-200" />
        <span>ارسال سریع به سراسر کشور</span>
      </div>
    </div>
  );
}
