"use client";

import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import { useProduct } from "../ProductContext";

export default function ProductToast() {
  const { toastMessage, toastTone } = useProduct();
  if (!toastMessage) return null;

  const Icon =
    toastTone === "success"
      ? CheckCircle2
      : toastTone === "error"
        ? AlertCircle
        : Info;
  const accent =
    toastTone === "success"
      ? "border-emerald-400/70"
      : toastTone === "error"
        ? "border-red-400/70"
        : "border-[#D9A8A0]";
  const iconColor =
    toastTone === "success"
      ? "text-emerald-400"
      : toastTone === "error"
        ? "text-red-400"
        : "text-[#D9A8A0]";

  return (
    <div
      role={toastTone === "error" ? "alert" : "status"}
      aria-live={toastTone === "error" ? "assertive" : "polite"}
      className={`fixed left-1/2 top-20 z-50 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center gap-2 border bg-cyan-950 px-4 py-3 text-[11px] leading-5 text-white shadow-2xl backdrop-blur-xl product-toast-enter sm:top-28 sm:w-auto sm:px-6 ${accent}`}
    >
      <Icon size={16} className={`shrink-0 ${iconColor}`} />
      <span>{toastMessage}</span>
    </div>
  );
}
