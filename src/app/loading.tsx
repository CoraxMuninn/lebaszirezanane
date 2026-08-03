import React from "react";

export default function GlobalLoading() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center bg-white text-right p-4" dir="rtl">
      <div className="flex flex-col items-center space-y-4">
        {/* Soft rotating spinner */}
        <div className="relative w-12 h-12">
          <div className="absolute inset-0 border-2 border-[#ECE7E3] rounded-full"></div>
          <div className="absolute inset-0 border-2 border-t-[#D9A8A0] border-r-[#D9A8A0] rounded-full animate-spin"></div>
        </div>
        
        <div className="text-center space-y-1">
          <span className="font-serif text-sm tracking-widest text-[#1A1A1A] font-semibold uppercase block">
            LEBASZIRZANANE
          </span>
          <span className="text-[10px] text-[#6F6F6F] font-light">
            در حال بارگذاری کلکسیون...
          </span>
        </div>
      </div>
    </div>
  );
}
