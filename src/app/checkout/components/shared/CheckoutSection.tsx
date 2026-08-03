import type { ReactNode } from "react";

interface CheckoutSectionProps {
  title: string;
  icon?: ReactNode;
  children: ReactNode;
}

/**
 * Shared panel used by the checkout side-sections that share the same white
 * card + icon-headed heading styling (Address and Discreet Shipping). Keeps the
 * panel/heading markup in one place so the individual sections stay focused.
 */
export default function CheckoutSection({ title, icon, children }: CheckoutSectionProps) {
  return (
    <div className="border border-[#ECE7E3] p-4 sm:p-5 lg:p-6 bg-white sharp-corners space-y-3 lg:space-y-4">
      <h3 className="font-bold text-sm text-[#1A1A1A] border-b border-[#ECE7E3] pb-2.5 lg:pb-3 flex items-center gap-2">
        {icon}
        {title}
      </h3>
      {children}
    </div>
  );
}
