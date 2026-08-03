"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Loader2 } from "lucide-react";
import { toast } from "sonner";

type ConfirmVariant = "default" | "danger";

export interface ConfirmOptions {
  /** Bold, short headline shown at the top of the dialog. */
  title: string;
  /** Optional supporting sentence under the title. */
  description?: string;
  /** Label for the confirm (destructive) button. Defaults to "تأیید". */
  confirmText?: string;
  /** Label for the safe button. Defaults to "انصراف". */
  cancelText?: string;
  /** Visual intent. "danger" paints the confirm button red. */
  variant?: ConfirmVariant;
  /**
   * The async action to run when the user confirms. While it is pending the
   * dialog shows a loading state. Throw from here to keep the dialog open and
   * surface an error toast (the dialog will NOT auto-close on rejection).
   */
  onConfirm?: () => Promise<void> | void;
}

interface ConfirmContextValue {
  confirm: (options: ConfirmOptions) => Promise<boolean>;
}

const ConfirmContext = createContext<ConfirmContextValue | null>(null);

/**
 * Returns a `confirm(options)` function that resolves to `true` when the user
 * confirms (and the action completes) and `false` when they cancel / dismiss.
 * Replaces the native, blocking `window.confirm()` with a styled, accessible
 * modal that supports an async loading state.
 */
export function useConfirm(): (options: ConfirmOptions) => Promise<boolean> {
  const ctx = useContext(ConfirmContext);
  if (!ctx) {
    throw new Error("useConfirm must be used within a <ConfirmProvider>");
  }
  return ctx.confirm;
}

export function ConfirmProvider({ children }: { children: React.ReactNode }) {
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  const [loading, setLoading] = useState(false);
  const resolveRef = useRef<((value: boolean) => void) | null>(null);
  const confirmBtnRef = useRef<HTMLButtonElement | null>(null);

  const confirm = useCallback((opts: ConfirmOptions): Promise<boolean> => {
    return new Promise<boolean>((resolve) => {
      resolveRef.current = resolve;
      setLoading(false);
      setOptions(opts);
    });
  }, []);

  const close = useCallback((result: boolean) => {
    resolveRef.current?.(result);
    resolveRef.current = null;
    setOptions(null);
    setLoading(false);
  }, []);

  const handleConfirm = useCallback(async () => {
    if (!options) return;
    if (options.onConfirm) {
      setLoading(true);
      try {
        await options.onConfirm();
        close(true);
      } catch (err) {
        setLoading(false);
        const message =
          err instanceof Error && err.message
            ? err.message
            : "عملیات ناموفق بود.";
        toast.error(message);
      }
    } else {
      close(true);
    }
  }, [options, close]);

  const handleCancel = useCallback(() => {
    if (loading) return;
    close(false);
  }, [loading, close]);

  // Keyboard accessibility: Escape dismisses (unless an action is in flight),
  // the confirm button receives focus on open, and the dialog is labelled.
  useEffect(() => {
    if (!options) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) {
        e.preventDefault();
        close(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    const focusTimer = window.setTimeout(() => confirmBtnRef.current?.focus(), 40);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      window.clearTimeout(focusTimer);
    };
  }, [options, loading, close]);

  const isDanger = options?.variant === "danger";

  return (
    <ConfirmContext.Provider value={{ confirm }}>
      {children}
      <AnimatePresence>
        {options && (
          <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget && !loading) close(false);
            }}
            role="presentation"
          >
            <motion.div
              className="w-full max-w-md bg-[#FAF8F6] border border-[#ECE7E3] sharp-corners shadow-2xl fade-in"
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="confirm-title"
              aria-describedby={options.description ? "confirm-desc" : undefined}
              dir="rtl"
            >
              <div className="p-6 space-y-4 text-right">
                <div className="flex items-start gap-3">
                  <div
                    className={`shrink-0 mt-0.5 w-10 h-10 flex items-center justify-center sharp-corners ${
                      isDanger
                        ? "bg-red-50 text-red-600"
                        : "bg-[#1A1A1A] text-[#D9A8A0]"
                    }`}
                  >
                    <AlertTriangle size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h2
                      id="confirm-title"
                      className="text-base font-light text-[#1A1A1A] font-serif"
                    >
                      {options.title}
                    </h2>
                    {options.description && (
                      <p
                        id="confirm-desc"
                        className="mt-1.5 text-xs font-light text-[#6F6F6F] leading-relaxed"
                      >
                        {options.description}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-[#ECE7E3] bg-white/40">
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={loading}
                  className="text-xs text-[#1A1A1A] border border-[#ECE7E3] bg-white hover:bg-gray-50 px-5 py-2.5 sharp-corners cursor-pointer transition-colors disabled:opacity-50"
                >
                  {options.cancelText || "انصراف"}
                </button>
                <button
                  ref={confirmBtnRef}
                  type="button"
                  onClick={handleConfirm}
                  disabled={loading}
                  className={`text-xs text-white px-5 py-2.5 sharp-corners cursor-pointer transition-colors disabled:opacity-70 flex items-center gap-2 ${
                    isDanger
                      ? "bg-red-600 hover:bg-red-700"
                      : "bg-[#1A1A1A] hover:bg-[#333333]"
                  }`}
                >
                  {loading && <Loader2 size={14} className="animate-spin" />}
                  {options.confirmText || "تأیید"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </ConfirmContext.Provider>
  );
}
