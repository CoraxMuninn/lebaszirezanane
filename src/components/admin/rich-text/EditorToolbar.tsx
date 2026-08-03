"use client";

import { useState } from "react";
import type { Editor } from "@tiptap/react";
import { useEditorState } from "@tiptap/react";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Code2,
  Columns3,
  Highlighter,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Palette,
  Pilcrow,
  Quote,
  Redo2,
  RemoveFormatting,
  Rows3,
  Strikethrough,
  Table2,
  Trash2,
  Underline,
  Undo2,
  Unlink2,
} from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

interface EditorToolbarProps {
  editor: Editor;
  isUploadingImage: boolean;
  onRequestImage: () => void;
}

interface ToolbarButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  label: string;
}

function ToolbarButton({ active = false, label, className, children, ...props }: ToolbarButtonProps) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      className={cn(
        "inline-flex size-8 shrink-0 items-center justify-center border border-transparent text-gray-600 transition-colors hover:border-[#D9A8A0]/50 hover:bg-[#D9A8A0]/10 hover:text-[#1A1A1A] disabled:cursor-not-allowed disabled:opacity-35 dark:text-gray-300 dark:hover:text-white",
        active && "border-[#D9A8A0] bg-[#D9A8A0]/15 text-[#1A1A1A] dark:text-white",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

function ToolbarDivider() {
  return <span className="mx-0.5 h-6 w-px shrink-0 bg-[#E5DFDB] dark:bg-white/10" aria-hidden="true" />;
}

function normalizeLink(value: string): string | null {
  const link = value.trim();
  if (!link) return null;
  if (/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(link)) return link;
  return `https://${link}`;
}

function LinkControl({ editor, active }: { editor: Editor; active: boolean }) {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState("");

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (nextOpen) setUrl(String(editor.getAttributes("link").href ?? ""));
  }

  function applyLink(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const href = normalizeLink(url);
    if (!href) return;

    const isExternal = /^https?:\/\//i.test(href);
    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({
        href,
        target: isExternal ? "_blank" : null,
        rel: isExternal ? "noopener noreferrer nofollow" : null,
      })
      .run();
    setOpen(false);
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <ToolbarButton active={active} label="افزودن یا ویرایش پیوند">
          <Link2 size={15} />
        </ToolbarButton>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 rounded-none p-3" dir="rtl">
        <PopoverHeader>
          <PopoverTitle className="text-xs">نشانی پیوند</PopoverTitle>
          <PopoverDescription className="text-[10px]">
            متن را انتخاب و نشانی داخلی یا کامل را وارد کنید.
          </PopoverDescription>
        </PopoverHeader>
        <form onSubmit={applyLink} className="flex gap-2">
          <input
            type="text"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://example.com"
            dir="ltr"
            autoFocus
            className="min-w-0 flex-1 border dark:border-white/15 dark:bg-white/5" />
          <button
            type="submit"
            className="bg-[#1A1A1A] px-3 py-1.5 text-[10px] font-semibold text-white hover:bg-[#D9A8A0]"
          >
            ثبت
          </button>
        </form>
      </PopoverContent>
    </Popover>
  );
}

export default function EditorToolbar({
  editor,
  isUploadingImage,
  onRequestImage,
}: EditorToolbarProps) {
  const state = useEditorState({
    editor,
    selector: ({ editor: currentEditor }) => ({
      paragraph: currentEditor.isActive("paragraph"),
      heading1: currentEditor.isActive("heading", { level: 1 }),
      heading2: currentEditor.isActive("heading", { level: 2 }),
      heading3: currentEditor.isActive("heading", { level: 3 }),
      heading4: currentEditor.isActive("heading", { level: 4 }),
      heading5: currentEditor.isActive("heading", { level: 5 }),
      heading6: currentEditor.isActive("heading", { level: 6 }),
      h1Count: (() => {
        let count = 0;
        currentEditor.state.doc.descendants((node) => {
          if (node.type.name === "heading" && node.attrs.level === 1) count += 1;
        });
        return count;
      })(),
      alignLeft: currentEditor.isActive({ textAlign: "left" }),
      alignCenter: currentEditor.isActive({ textAlign: "center" }),
      alignRight: currentEditor.isActive({ textAlign: "right" }),
      alignJustify: currentEditor.isActive({ textAlign: "justify" }),
      bold: currentEditor.isActive("bold"),
      italic: currentEditor.isActive("italic"),
      underline: currentEditor.isActive("underline"),
      strike: currentEditor.isActive("strike"),
      bulletList: currentEditor.isActive("bulletList"),
      orderedList: currentEditor.isActive("orderedList"),
      blockquote: currentEditor.isActive("blockquote"),
      codeBlock: currentEditor.isActive("codeBlock"),
      link: currentEditor.isActive("link"),
      table: currentEditor.isActive("table"),
      textColor: String(currentEditor.getAttributes("textStyle").color ?? "#1a1a1a"),
      highlightColor: String(currentEditor.getAttributes("highlight").color ?? "#fef08a"),
      canUndo: currentEditor.can().chain().focus().undo().run(),
      canRedo: currentEditor.can().chain().focus().redo().run(),
    }),
  });

  const headingValue = state.heading1
    ? "1"
    : state.heading2
      ? "2"
      : state.heading3
        ? "3"
        : state.heading4
          ? "4"
          : state.heading5
            ? "5"
            : state.heading6
              ? "6"
              : "paragraph";

  function setBlockType(value: string) {
    if (value === "paragraph") {
      editor.chain().focus().setParagraph().run();
      return;
    }
    const level = Number(value) as 1 | 2 | 3 | 4 | 5 | 6;
    if (level === 1 && state.h1Count >= 1 && !state.heading1) return;
    editor.chain().focus().toggleHeading({ level }).run();
  }

  return (
    <div
      className="sticky top-0 z-10 flex flex-wrap items-center gap-0.5 border-b border-[#E5DFDB] bg-white/95 p-2 backdrop-blur-sm dark:border-white/10 dark:bg-[#1A1A1A]/95"
      role="toolbar"
      aria-label="ابزارهای ویرایش مقاله"
    >
      <label className="relative flex h-8 shrink-0 items-center gap-1 border border-[#E5DFDB] bg-[#FAF8F6] px-2 text-[10px] font-medium text-gray-700 dark:border-white/10 dark:bg-white/5 dark:text-gray-200">
        <Pilcrow size={13} />
        <span className="sr-only">نوع پاراگراف</span>
        <select
          value={headingValue}
          onChange={(event) => setBlockType(event.target.value)}
          className="appearance-none bg-transparent pl-3"
          aria-label="انتخاب نوع پاراگراف" >
          <option value="paragraph">متن معمولی</option>
          <option value="1" disabled={state.h1Count >= 1 && !state.heading1}>عنوان ۱ (فقط یک‌بار)</option>
          <option value="2">عنوان ۲</option>
          <option value="3">عنوان ۳</option>
          <option value="4">عنوان ۴</option>
          <option value="5">عنوان ۵</option>
          <option value="6">عنوان ۶</option>
        </select>
      </label>

      <ToolbarDivider />

      <ToolbarButton active={state.bold} label="ضخیم (Ctrl+B)" onClick={() => editor.chain().focus().toggleBold().run()}>
        <Bold size={15} />
      </ToolbarButton>
      <ToolbarButton active={state.italic} label="مورب (Ctrl+I)" onClick={() => editor.chain().focus().toggleItalic().run()}>
        <Italic size={15} />
      </ToolbarButton>
      <ToolbarButton active={state.underline} label="زیرخط (Ctrl+U)" onClick={() => editor.chain().focus().toggleUnderline().run()}>
        <Underline size={15} />
      </ToolbarButton>
      <ToolbarButton active={state.strike} label="خط‌خورده" onClick={() => editor.chain().focus().toggleStrike().run()}>
        <Strikethrough size={15} />
      </ToolbarButton>

      <label
        className="relative inline-flex size-8 shrink-0 cursor-pointer items-center justify-center text-gray-600 hover:bg-[#D9A8A0]/10 dark:text-gray-300"
        title="رنگ متن"
      >
        <Palette size={15} />
        <input
          type="color"
          value={/^#[0-9a-f]{6}$/i.test(state.textColor) ? state.textColor : "#1a1a1a"}
          onChange={(event) => editor.chain().focus().setColor(event.target.value).run()}
          aria-label="انتخاب رنگ متن"
          className="absolute inset-x-1 bottom-0 h-1 w-6 cursor-pointer border-0 bg-transparent p-0"
        />
      </label>
      <label
        className="relative inline-flex size-8 shrink-0 cursor-pointer items-center justify-center text-gray-600 hover:bg-[#D9A8A0]/10 dark:text-gray-300"
        title="رنگ پس‌زمینه متن"
      >
        <Highlighter size={15} />
        <input
          type="color"
          value={/^#[0-9a-f]{6}$/i.test(state.highlightColor) ? state.highlightColor : "#fef08a"}
          onChange={(event) => editor.chain().focus().setHighlight({ color: event.target.value }).run()}
          aria-label="انتخاب رنگ برجسته‌سازی"
          className="absolute inset-x-1 bottom-0 h-1 w-6 cursor-pointer border-0 bg-transparent p-0"
        />
      </label>
      <ToolbarButton
        label="پاک کردن قالب‌بندی"
        onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}
      >
        <RemoveFormatting size={15} />
      </ToolbarButton>

      <ToolbarDivider />

      <ToolbarButton active={state.alignRight} label="چینش راست" onClick={() => editor.chain().focus().setTextAlign("right").run()}>
        <AlignRight size={15} />
      </ToolbarButton>
      <ToolbarButton active={state.alignCenter} label="چینش وسط" onClick={() => editor.chain().focus().setTextAlign("center").run()}>
        <AlignCenter size={15} />
      </ToolbarButton>
      <ToolbarButton active={state.alignLeft} label="چینش چپ" onClick={() => editor.chain().focus().setTextAlign("left").run()}>
        <AlignLeft size={15} />
      </ToolbarButton>
      <ToolbarButton active={state.alignJustify} label="تراز دوطرفه" onClick={() => editor.chain().focus().setTextAlign("justify").run()}>
        <AlignJustify size={15} />
      </ToolbarButton>

      <ToolbarDivider />

      <ToolbarButton active={state.bulletList} label="فهرست نشانه‌دار" onClick={() => editor.chain().focus().toggleBulletList().run()}>
        <List size={15} />
      </ToolbarButton>
      <ToolbarButton active={state.orderedList} label="فهرست شماره‌دار" onClick={() => editor.chain().focus().toggleOrderedList().run()}>
        <ListOrdered size={15} />
      </ToolbarButton>
      <ToolbarButton active={state.blockquote} label="نقل‌قول" onClick={() => editor.chain().focus().toggleBlockquote().run()}>
        <Quote size={15} />
      </ToolbarButton>
      <ToolbarButton active={state.codeBlock} label="بلوک کد" onClick={() => editor.chain().focus().toggleCodeBlock().run()}>
        <Code2 size={15} />
      </ToolbarButton>
      <ToolbarButton label="خط جداکننده" onClick={() => editor.chain().focus().setHorizontalRule().run()}>
        <Minus size={16} />
      </ToolbarButton>

      <ToolbarDivider />

      <LinkControl editor={editor} active={state.link} />
      <ToolbarButton
        label="حذف پیوند"
        disabled={!state.link}
        onClick={() => editor.chain().focus().unsetLink().run()}
      >
        <Unlink2 size={15} />
      </ToolbarButton>
      <ToolbarButton label="افزودن تصویر" disabled={isUploadingImage} onClick={onRequestImage}>
        <ImagePlus size={15} />
      </ToolbarButton>

      <Popover>
        <PopoverTrigger asChild>
          <ToolbarButton active={state.table} label="ابزارهای جدول">
            <Table2 size={15} />
          </ToolbarButton>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-64 rounded-none p-3" dir="rtl">
          <PopoverHeader>
            <PopoverTitle className="text-xs">مدیریت جدول</PopoverTitle>
            <PopoverDescription className="text-[10px]">
              برای ویرایش سطر یا ستون، نشانگر را داخل جدول قرار دهید.
            </PopoverDescription>
          </PopoverHeader>
          <button
            type="button"
            onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}
            className="flex w-full items-center gap-2 border border-[#ECE7E3] px-2.5 py-2 text-[10px] hover:border-[#D9A8A0]"
          >
            <Table2 size={14} />
            درج جدول ۳ × ۳
          </button>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              disabled={!state.table}
              onClick={() => editor.chain().focus().addRowAfter().run()}
              className="flex items-center gap-1 border border-[#ECE7E3] px-2 py-1.5 text-[10px] disabled:opacity-40"
            >
              <Rows3 size={13} /> افزودن سطر
            </button>
            <button
              type="button"
              disabled={!state.table}
              onClick={() => editor.chain().focus().addColumnAfter().run()}
              className="flex items-center gap-1 border border-[#ECE7E3] px-2 py-1.5 text-[10px] disabled:opacity-40"
            >
              <Columns3 size={13} /> افزودن ستون
            </button>
            <button
              type="button"
              disabled={!state.table}
              onClick={() => editor.chain().focus().deleteRow().run()}
              className="flex items-center gap-1 border border-red-200 px-2 py-1.5 text-[10px] text-red-600 disabled:opacity-40"
            >
              <Trash2 size={13} /> حذف سطر
            </button>
            <button
              type="button"
              disabled={!state.table}
              onClick={() => editor.chain().focus().deleteColumn().run()}
              className="flex items-center gap-1 border border-red-200 px-2 py-1.5 text-[10px] text-red-600 disabled:opacity-40"
            >
              <Trash2 size={13} /> حذف ستون
            </button>
          </div>
          <button
            type="button"
            disabled={!state.table}
            onClick={() => editor.chain().focus().deleteTable().run()}
            className="flex w-full items-center justify-center gap-1 bg-red-50 px-2 py-1.5 text-[10px] font-semibold text-red-700 disabled:opacity-40 dark:bg-red-950/30 dark:text-red-300"
          >
            <Trash2 size={13} /> حذف کامل جدول
          </button>
        </PopoverContent>
      </Popover>

      <ToolbarDivider />

      <ToolbarButton label="واگرد (Ctrl+Z)" disabled={!state.canUndo} onClick={() => editor.chain().focus().undo().run()}>
        <Undo2 size={15} />
      </ToolbarButton>
      <ToolbarButton label="ازنو (Ctrl+Shift+Z)" disabled={!state.canRedo} onClick={() => editor.chain().focus().redo().run()}>
        <Redo2 size={15} />
      </ToolbarButton>
    </div>
  );
}
