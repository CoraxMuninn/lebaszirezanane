"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { EditorContent, useEditor, useEditorState, type Editor, type JSONContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Color, TextStyle } from "@tiptap/extension-text-style";
import Highlight from "@tiptap/extension-highlight";
import Image from "@tiptap/extension-image";
import TextAlign from "@tiptap/extension-text-align";
import { Table, TableCell, TableHeader, TableRow } from "@tiptap/extension-table";
import { AlertCircle, CheckCircle2, Eye, ImageUp, LoaderCircle, Pencil } from "lucide-react";
import { useUploadThing } from "@/lib/uploadthing";
import EditorToolbar from "./EditorToolbar";
import { formatCount } from "@/lib/formatPrice";

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

const editorExtensions = [
  StarterKit.configure({
    heading: { levels: [1, 2, 3, 4, 5, 6] },
    link: {
      openOnClick: false,
      autolink: true,
      linkOnPaste: true,
      defaultProtocol: "https",
      HTMLAttributes: {
        rel: "noopener noreferrer nofollow",
      },
    },
  }),
  TextStyle.configure({ mergeNestedSpanStyles: true }),
  Color.configure({ types: ["textStyle"] }),
  Highlight.configure({ multicolor: true }),
  TextAlign.configure({
    types: ["heading", "paragraph", "blockquote"],
    alignments: ["left", "center", "right", "justify"],
    defaultAlignment: "right",
  }),
  Image.configure({
    allowBase64: false,
    HTMLAttributes: {
      loading: "lazy",
    },
  }),
  Table.configure({
    resizable: false,
    allowTableNodeSelection: true,
  }),
  TableRow,
  TableHeader,
  TableCell,
];

interface ArticleEditorProps {
  value: string;
  onChange: (html: string) => void;
  onUploadingChange?: (isUploading: boolean) => void;
}

function EditorFooter({ editor }: { editor: Editor }) {
  const counts = useEditorState({
    editor,
    selector: ({ editor: currentEditor }) => {
      const text = currentEditor.getText().trim();
      return {
        characters: text.length,
        words: text ? text.split(/\s+/u).length : 0,
      };
    },
  });

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5DFDB] bg-[#FAF8F6] px-3 py-2 text-[9px] text-gray-500 dark:border-white/10 dark:bg-white/5 dark:text-gray-400">
      <span className="flex items-center gap-1">
        <CheckCircle2 size={11} className="text-emerald-600" />
        خروجی HTML استاندارد و آماده انتشار
      </span>
      <span>
        {formatCount(counts.words)} واژه · {formatCount(counts.characters)} نویسه
      </span>
    </div>
  );
}

export default function ArticleEditor({
  value,
  onChange,
  onUploadingChange,
}: ArticleEditorProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const editorRef = useRef<Editor | null>(null);
  const onChangeRef = useRef(onChange);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState("");
  const [mode, setMode] = useState<"edit" | "preview">("edit");
  const [previewHtml, setPreviewHtml] = useState("");
  const [previewError, setPreviewError] = useState("");
  const [previewLoading, setPreviewLoading] = useState(false);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const { startUpload, isUploading } = useUploadThing("imageUploader", {
    uploadProgressGranularity: "fine",
    onUploadBegin: () => {
      setUploadProgress(0);
      setUploadError("");
    },
    onUploadProgress: setUploadProgress,
    onUploadError: (error) => {
      setUploadProgress(0);
      setUploadError(
        error.message
          ? `بارگذاری تصویر داخل متن انجام نشد: ${error.message}`
          : "بارگذاری تصویر داخل متن انجام نشد.",
      );
    },
  });

  useEffect(() => {
    onUploadingChange?.(isUploading);
  }, [isUploading, onUploadingChange]);

  const uploadAndInsertImages = useCallback(
    async (files: File[], position?: number) => {
      const imageFiles = files.filter((file) => file.type.startsWith("image/"));

      if (imageFiles.length === 0) {
        setUploadError("فایل انتخاب‌شده باید تصویر باشد.");
        return;
      }
      if (imageFiles.length > 4) {
        setUploadError("در هر بار حداکثر ۴ تصویر داخل متن قرار دهید.");
        return;
      }
      if (imageFiles.some((file) => file.size > MAX_IMAGE_BYTES)) {
        setUploadError("حجم هر تصویر داخل متن نباید بیشتر از ۴ مگابایت باشد.");
        return;
      }

      setUploadError("");

      try {
        const uploadedFiles = await startUpload(imageFiles);
        const currentEditor = editorRef.current;
        if (!uploadedFiles || uploadedFiles.length === 0 || !currentEditor || currentEditor.isDestroyed) {
          return;
        }

        const imageNodes: JSONContent[] = uploadedFiles.map((file) => ({
          type: "image",
          attrs: {
            src: file.url,
            alt: file.name,
            title: file.name,
          },
        }));
        imageNodes.push({ type: "paragraph" });

        const chain = currentEditor.chain().focus();
        if (typeof position === "number") {
          const safePosition = Math.min(position, currentEditor.state.doc.content.size);
          chain.insertContentAt(safePosition, imageNodes).run();
        } else {
          chain.insertContent(imageNodes).run();
        }

        setUploadProgress(100);
        if (fileInputRef.current) fileInputRef.current.value = "";
      } catch (error) {
        setUploadProgress(0);
        setUploadError(
          error instanceof Error && error.message
            ? `بارگذاری تصویر داخل متن انجام نشد: ${error.message}`
            : "ارتباط با سرویس بارگذاری تصویر برقرار نشد.",
        );
      }
    },
    [startUpload],
  );

  const editor = useEditor({
    extensions: editorExtensions,
    content: value || "",
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "article-editor-content",
        dir: "rtl",
        role: "textbox",
        "aria-label": "محتوای مقاله",
        spellcheck: "true",
      },
      handleDrop(view, event) {
        const files = Array.from(event.dataTransfer?.files ?? []);
        const imageFiles = files.filter((file) => file.type.startsWith("image/"));
        if (imageFiles.length === 0) return false;

        event.preventDefault();
        const coordinates = view.posAtCoords({ left: event.clientX, top: event.clientY });
        void uploadAndInsertImages(imageFiles, coordinates?.pos);
        return true;
      },
      handlePaste(view, event) {
        const files = Array.from(event.clipboardData?.files ?? []);
        const imageFiles = files.filter((file) => file.type.startsWith("image/"));
        if (imageFiles.length === 0) return false;

        event.preventDefault();
        void uploadAndInsertImages(imageFiles, view.state.selection.from);
        return true;
      },
    },
    onUpdate: ({ editor: currentEditor }) => {
      onChangeRef.current(currentEditor.getHTML());
    },
  });

  useEffect(() => {
    editorRef.current = editor;
    return () => {
      editorRef.current = null;
    };
  }, [editor]);

  useEffect(() => {
    if (!editor || editor.isDestroyed) return;
    const nextContent = value || "";
    if (editor.getHTML() !== nextContent) {
      editor.commands.setContent(nextContent, { emitUpdate: false });
    }
  }, [editor, value]);

  async function showPreview() {
    setPreviewLoading(true);
    setPreviewError("");
    try {
      const response = await fetch("/api/admin/articles/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: editor?.getHTML() ?? value }),
        cache: "no-store",
      });
      const result = (await response.json()) as { html?: string; error?: string };
      if (!response.ok || typeof result.html !== "string") {
        throw new Error(result.error || "ساخت پیش‌نمایش ناموفق بود.");
      }
      setPreviewHtml(result.html);
      setMode("preview");
    } catch (error) {
      setPreviewError(error instanceof Error ? error.message : "ساخت پیش‌نمایش ناموفق بود.");
    } finally {
      setPreviewLoading(false);
    }
  }

  function handleFileSelection(event: React.ChangeEvent<HTMLInputElement>) {
    void uploadAndInsertImages(Array.from(event.target.files ?? []));
  }

  if (!editor) {
    return (
      <div className="flex min-h-72 items-center justify-center border border-[#E5DFDB] bg-[#FAF8F6] text-xs text-gray-500 dark:border-white/10 dark:bg-white/5 dark:text-gray-400">
        <LoaderCircle size={18} className="ml-2 animate-spin text-[#D9A8A0]" />
        در حال آماده‌سازی ویرایشگر...
      </div>
    );
  }

  return (
    <div className="overflow-hidden border border-[#D8D0CB] bg-white shadow-sm focus-within:border-[#D9A8A0] focus-within:ring-1 focus-within:ring-[#D9A8A0]/25 dark:border-white/15 dark:bg-[#1A1A1A]">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        disabled={isUploading}
        onChange={handleFileSelection}
        className="sr-only"
        aria-label="انتخاب تصویر برای محتوای مقاله"
      />

      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5DFDB] bg-[#FAF8F6] px-3 py-2 dark:border-white/10 dark:bg-white/5">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setMode("edit")}
            className={`inline-flex h-8 items-center gap-1.5 px-3 text-[10px] font-semibold transition-colors ${
              mode === "edit" ? "bg-[#1A1A1A] text-white" : "bg-white text-gray-600"
            }`}
          >
            <Pencil size={12} /> ویرایش
          </button>
          <button
            type="button"
            onClick={() => void showPreview()}
            disabled={previewLoading}
            className={`inline-flex h-8 items-center gap-1.5 px-3 text-[10px] font-semibold transition-colors disabled:opacity-50 ${
              mode === "preview" ? "bg-[#1A1A1A] text-white" : "bg-white text-gray-600"
            }`}
          >
            {previewLoading ? <LoaderCircle size={12} className="animate-spin" /> : <Eye size={12} />}
            پیش‌نمایش امن
          </button>
        </div>
        <span className="text-[9px] text-gray-500">H1 یکتا · بدون پرش در سلسله‌مراتب عنوان‌ها</span>
      </div>

      {previewError && (
        <p role="alert" className="flex items-center gap-1.5 border-b border-red-100 bg-red-50 px-3 py-2 text-[10px] font-semibold text-red-700">
          <AlertCircle size={12} /> {previewError}
        </p>
      )}

      {mode === "edit" ? (
        <>
          <EditorToolbar
            editor={editor}
            isUploadingImage={isUploading}
            onRequestImage={() => fileInputRef.current?.click()}
          />
          <EditorContent editor={editor} />
        </>
      ) : (
        <div className="min-h-72 bg-white p-5 sm:p-7" aria-label="پیش‌نمایش محتوای مقاله">
          <div
            className="article-rich-text max-w-none text-right text-sm leading-7 text-[#1A1A1A]"
            dangerouslySetInnerHTML={{ __html: previewHtml }}
          />
        </div>
      )}

      {isUploading && (
        <div className="border-t border-[#E5DFDB] bg-[#FAF8F6] px-3 py-2 dark:border-white/10 dark:bg-white/5" aria-live="polite">
          <div className="mb-1 flex items-center justify-between text-[9px] text-gray-500 dark:text-gray-400">
            <span className="flex items-center gap-1">
              <ImageUp size={11} className="text-[#D9A8A0]" />
              در حال ارسال تصویر و درج در مقاله...
            </span>
            <span dir="ltr">{Math.round(uploadProgress)}%</span>
          </div>
          <div
            role="progressbar"
            aria-label="پیشرفت بارگذاری تصویر محتوای مقاله"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(uploadProgress)}
            className="h-1.5 overflow-hidden bg-gray-200 dark:bg-white/10"
          >
            <div
              className="h-full bg-[#D9A8A0] transition-[width] duration-200"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      {uploadError && (
        <p className="flex items-start gap-1 border-t border-red-100 bg-red-50 px-3 py-2 text-[10px] font-semibold text-red-700 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-300" role="alert">
          <AlertCircle size={12} className="mt-0.5 shrink-0" />
          {uploadError}
        </p>
      )}

      <EditorFooter editor={editor} />
    </div>
  );
}
