"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ImagePlus,
  LoaderCircle,
  RefreshCw,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { useUploadThing } from "@/lib/uploadthing";
import { cn } from "@/lib/utils";
import { formatCount } from "@/lib/formatPrice";

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

interface ImageUploaderProps {
  onImageUpload: (url: string) => void;
  label?: string;
  value?: string;
  multiple?: boolean;
  onRemove?: () => void;
  onUploadingChange?: (isUploading: boolean) => void;
  className?: string;
}

export default function ImageUploader({
  onImageUpload,
  label = "بارگذاری مستقیم فایل تصویر",
  value,
  multiple = true,
  onRemove,
  onUploadingChange,
  className,
}: ImageUploaderProps) {
  const inputId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploadedCount, setUploadedCount] = useState(0);

  const { startUpload, isUploading } = useUploadThing("imageUploader", {
    uploadProgressGranularity: "fine",
    onUploadBegin: () => {
      setProgress(0);
      setError("");
    },
    onUploadProgress: setProgress,
    onClientUploadComplete: (files) => {
      if (files.length === 0) return;

      const completedFiles = multiple ? files : files.slice(0, 1);
      completedFiles.forEach((file) => onImageUpload(file.url));
      setUploadedCount(completedFiles.length);
      setProgress(100);
      setError("");

      if (fileInputRef.current) fileInputRef.current.value = "";
    },
    onUploadError: (uploadError) => {
      setProgress(0);
      setError(
        uploadError.message
          ? `بارگذاری تصویر انجام نشد: ${uploadError.message}`
          : "بارگذاری تصویر انجام نشد. لطفاً دوباره تلاش کنید.",
      );
    },
  });

  useEffect(() => {
    onUploadingChange?.(isUploading);
  }, [isUploading, onUploadingChange]);

  function validateFiles(files: File[]): File[] | null {
    const selectedFiles = multiple ? files.slice(0, 4) : files.slice(0, 1);

    if (files.length > (multiple ? 4 : 1)) {
      setError(multiple ? "در هر بار حداکثر ۴ تصویر انتخاب کنید." : "فقط یک تصویر انتخاب کنید.");
      return null;
    }

    const invalidType = selectedFiles.find((file) => !file.type.startsWith("image/"));
    if (invalidType) {
      setError("فایل انتخاب‌شده باید یک تصویر معتبر باشد.");
      return null;
    }

    const oversizedFile = selectedFiles.find((file) => file.size > MAX_IMAGE_BYTES);
    if (oversizedFile) {
      setError("حجم هر تصویر نباید بیشتر از ۴ مگابایت باشد.");
      return null;
    }

    return selectedFiles;
  }

  async function uploadSelectedFiles(files: File[]) {
    const validFiles = validateFiles(files);
    if (!validFiles || validFiles.length === 0) return;

    setUploadedCount(0);
    setError("");

    try {
      await startUpload(validFiles);
    } catch (uploadError) {
      setProgress(0);
      setError(
        uploadError instanceof Error && uploadError.message
          ? `بارگذاری تصویر انجام نشد: ${uploadError.message}`
          : "ارتباط با سرویس بارگذاری برقرار نشد. لطفاً دوباره تلاش کنید.",
      );
    }
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    void uploadSelectedFiles(files);
  }

  function handleDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    if (isUploading) return;
    void uploadSelectedFiles(Array.from(event.dataTransfer.files));
  }

  function openFilePicker() {
    if (!isUploading) fileInputRef.current?.click();
  }

  return (
    <div className={cn("space-y-2 text-right", className)} dir="rtl">
      <label htmlFor={inputId} className="block text-[11px] font-semibold text-gray-600 dark:text-gray-300">
        {label}
      </label>

      <input
        ref={fileInputRef}
        id={inputId}
        type="file"
        accept="image/*"
        multiple={multiple}
        className="sr-only"
        disabled={isUploading}
        onChange={handleFileChange}
      />

      <div
        onDragEnter={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            setIsDragging(false);
          }
        }}
        onDrop={handleDrop}
        className={cn(
          "relative overflow-hidden border-2 border-dashed border-[#DED7D2] bg-[#FAF8F6] transition-colors dark:border-white/15 dark:bg-white/5",
          isDragging && "border-[#D9A8A0] bg-[#D9A8A0]/10",
          isUploading && "pointer-events-none",
          value ? "min-h-48" : "min-h-28",
        )}
      >
        {value ? (
          <>
            <Image
              src={value}
              alt="پیش‌نمایش تصویر بارگذاری‌شده"
              fill
              sizes="(max-width: 768px) 100vw, 560px"
              className={cn("object-cover transition-opacity", isUploading && "opacity-40")}
            />
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-black/80 to-transparent p-3 pt-10">
              <span className="flex items-center gap-1.5 text-[10px] font-medium text-white">
                <CheckCircle2 size={14} className="text-emerald-300" />
                تصویر آماده است
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={openFilePicker}
                  disabled={isUploading}
                  className="inline-flex items-center gap-1 bg-white/95 px-2.5 py-1.5 text-[10px] font-semibold text-[#1A1A1A] transition-colors hover:bg-[#D9A8A0] hover:text-white disabled:opacity-60"
                >
                  <RefreshCw size={12} />
                  جایگزینی
                </button>
                {onRemove && (
                  <button
                    type="button"
                    onClick={onRemove}
                    disabled={isUploading}
                    aria-label="حذف تصویر"
                    className="bg-red-600/90 p-1.5 text-white transition-colors hover:bg-red-700 disabled:opacity-60"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={openFilePicker}
            disabled={isUploading}
            className="flex min-h-28 w-full flex-col items-center justify-center gap-1.5 p-4 text-center disabled:cursor-wait"
          >
            {isUploading ? (
              <LoaderCircle size={22} className="animate-spin text-[#D9A8A0]" />
            ) : isDragging ? (
              <ImagePlus size={24} className="text-[#D9A8A0]" />
            ) : (
              <UploadCloud size={24} className="text-[#6F6F6F] dark:text-gray-300" />
            )}
            <span className="text-[11px] font-semibold text-[#1A1A1A] dark:text-gray-100">
              {isUploading
                ? "در حال ارسال تصویر به UploadThing..."
                : isDragging
                  ? "تصویر را اینجا رها کنید"
                  : multiple
                    ? "تصاویر را انتخاب کنید یا اینجا بکشید"
                    : "تصویر را انتخاب کنید یا اینجا بکشید"}
            </span>
            <span className="text-[9px] text-gray-500 dark:text-gray-400">
              تصویر تا ۴ مگابایت{multiple ? " — حداکثر ۴ فایل" : ""}
            </span>
          </button>
        )}

        {isUploading && value && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-[#1A1A1A] dark:text-white">
            <LoaderCircle size={24} className="animate-spin text-[#D9A8A0]" />
            <span className="text-[11px] font-semibold">در حال جایگزینی تصویر...</span>
          </div>
        )}
      </div>

      {isUploading && (
        <div className="space-y-1" aria-live="polite">
          <div className="flex justify-between text-[9px] text-gray-500 dark:text-gray-400">
            <span>پیشرفت بارگذاری</span>
            <span dir="ltr">{Math.round(progress)}%</span>
          </div>
          <div
            role="progressbar"
            aria-label="پیشرفت بارگذاری تصویر"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
            className="h-1.5 overflow-hidden bg-gray-200 dark:bg-white/10"
          >
            <div
              className="h-full bg-[#D9A8A0] transition-[width] duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {!isUploading && uploadedCount > 0 && !value && (
        <p className="flex items-center gap-1 text-[10px] font-semibold text-emerald-700 dark:text-emerald-400" role="status">
          <CheckCircle2 size={12} />
          {formatCount(uploadedCount)} تصویر با موفقیت بارگذاری شد.
        </p>
      )}

      {error && (
        <p className="flex items-start gap-1 text-[10px] font-semibold text-red-600 dark:text-red-400" role="alert">
          <AlertCircle size={12} className="mt-0.5 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}
