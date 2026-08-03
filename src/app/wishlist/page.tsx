import React from "react";
import WishlistClient from "./WishlistClient";

export const metadata = {
  title: "لیست علاقه‌مندی‌های من - Lebaszirzanane | کلوپ ",
  description: "لیست محصولات نشاندار شده و مورد علاقه شما جهت خریدهای آینده.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function WishlistPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 md:py-8 lg:py-10" dir="rtl">
      <WishlistClient />
    </div>
  );
}
