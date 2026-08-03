"use client";

import React, { useMemo } from "react";
import { Plus, Edit, Trash2, FolderTree, FolderPlus } from "lucide-react";
import { useAdmin } from "../AdminContext";
import AdminEmptyState from "./shared/AdminEmptyState";
import AdminSectionHeader from "./shared/AdminSectionHeader";
import AdminModal from "./shared/AdminModal";
import { Input } from "@/components/ui/input";
import type { CategoryPayload } from "@/lib/types";
import { formatToman, formatCount } from "@/lib/formatPrice";

function getSeoFormFromPayload(cat: CategoryPayload) {
  const seo = cat.seoContent;
  let buyingGuideStr = "";
  if (seo?.buyingGuide) {
    try {
      const parsed = JSON.parse(seo.buyingGuide);
      if (Array.isArray(parsed)) {
        buyingGuideStr = parsed.join("\n");
      } else {
        buyingGuideStr = String(seo.buyingGuide);
      }
    } catch {
      buyingGuideStr = String(seo.buyingGuide);
    }
  }

  const faqs = (seo?.faqs || []).map((f) => ({
    question: f.question,
    answer: f.answer,
    order: f.order,
  }));

  return {
    metaTitle: seo?.metaTitle || "",
    metaDescription: seo?.metaDescription || "",
    introText: seo?.introText || "",
    buyingGuideTitle: seo?.buyingGuideTitle || "",
    buyingGuide: buyingGuideStr,
    faqs,
  };
}

/** TAB 3 — Category tree + add/edit category modal. */
export default function CategoriesTab() {
  const {
    categories,
    handleOpenAddCategory,
    handleOpenAddSubcategory,
    handleDeleteCategory,
    // modal
    showCategoryModal,
    setShowCategoryModal,
    editingCategory,
    setEditingCategory,
    categoryForm,
    setCategoryForm,
    handleSaveCategory,
    loading,
  } = useAdmin();

  const addButton = (
    <button
      type="button"
      onClick={handleOpenAddCategory}
      className="sharp-corners flex min-h-11 items-center justify-center gap-1 bg-[#1A1A1A] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#D9A8A0]"
    >
      <Plus size={14} aria-hidden="true" />
      ایجاد دسته جدید
    </button>
  );

  // Parent options for the add/edit modal: every visible category (main +
  // subcategories, so deeper trees can be built), excluding the category being
  // edited and its own descendants (cycle prevention in the UI — the API and
  // DB triggers enforce the same rule server-side).
  const editingCategoryId = editingCategory?.id;
  const descendantIds = useMemo(() => {
    const ids = new Set<string>();
    if (!editingCategoryId) return ids;
    const queue = categories
      .filter((c) => c.parentId === editingCategoryId)
      .map((c) => c.id);
    while (queue.length > 0) {
      const id = queue.shift()!;
      if (ids.has(id)) continue;
      ids.add(id);
      for (const c of categories) {
        if (c.parentId === id) queue.push(c.id);
      }
    }
    return ids;
  }, [categories, editingCategoryId]);

  const parentOptions = useMemo(() => {
    const options: { id: string; name: string; depth: number }[] = [];
    // Only ROOT categories (parentId === null) are emitted as depth-0 entries.
    // The admin category query returns every category at the top level (with
    // children nested), so a child category is already present under its
    // parent's `children`. Iterating over it again at the top level would emit
    // the same id twice (once as depth-1 child, once as depth-0 root) — which
    // produced duplicate React keys. Filtering to roots fixes the source.
    for (const parent of categories) {
      if (parent.parentId) continue; // child → already nested under its parent
      if (parent.id === editingCategoryId || descendantIds.has(parent.id)) continue;
      options.push({ id: parent.id, name: parent.name, depth: 0 });
      for (const child of parent.children ?? []) {
        if (child.id === editingCategoryId || descendantIds.has(child.id)) continue;
        options.push({ id: child.id, name: child.name, depth: 1 });
      }
    }
    // Defensive safety net: guard against any future data shape that could
    // still duplicate an id (e.g. a category appearing both as a root and as a
    // nested child in the same payload). Keeps the first occurrence, preserving
    // hierarchy order — this is protection, not a substitute for the fix above.
    const seen = new Set<string>();
    return options.filter((option) => {
      if (seen.has(option.id)) return false;
      seen.add(option.id);
      return true;
    });
  }, [categories, editingCategoryId, descendantIds]);

  // Only ROOT (parent) categories are shown as top-level tree rows. The admin
  // category query returns every category at the top level (children nested
  // inside their parent), so filtering to roots here prevents a subcategory from
  // being rendered twice — once nested under its parent and once as a standalone
  // "main" row. This is a display-only change; the hierarchy in the database
  // (and in the modal's parent options) is untouched.
  const rootCategories = useMemo(
    () => categories.filter((category) => !category.parentId),
    [categories],
  );

  const totalSubcategories = categories.reduce((sum, cat) => sum + (cat.children?.length ?? 0), 0);

  return (
    <>
      <div className="space-y-5">
        <AdminSectionHeader
          title="مدیریت درخت دسته‌بندی‌ها"
          description={`${formatCount(categories.length)} دسته اصلی و ${formatToman(totalSubcategories)} زیر‌دسته`}
          action={addButton}
        />

        {rootCategories.length === 0 ? (
          <AdminEmptyState
            title="هیچ دسته‌بندی ثبت نشده است"
            description="ساختار فروشگاه با دسته‌های اصلی و زیر‌دسته‌ها شکل می‌گیرد."
            icon={<FolderTree size={18} />}
            action={addButton}
          />
        ) : (
          <ul className="space-y-4 text-xs font-light text-[#1A1A1A]">
            {rootCategories.map((parent) => (
              <li key={parent.id} className="sharp-corners space-y-3 border border-[#ECE7E3] bg-[#FAF8F6] p-4 shadow-sm">
                <div className="flex flex-col gap-2 border-b border-[#ECE7E3]/60 pb-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <strong className="text-sm font-semibold">{parent.name}</strong>
                    <span dir="ltr" className="font-mono text-[10px] text-gray-400">
                      /{parent.slug}
                    </span>
                    <span className="bg-white px-2 py-0.5 text-[9px] font-semibold text-[#B97970]">
                      {formatCount((parent.children?.length ?? 0))} زیر‌دسته
                    </span>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-1">
                    <button
                      type="button"
                      onClick={() => handleOpenAddSubcategory(parent)}
                      aria-label={`افزودن زیردسته برای ${parent.name}`}
                      title="افزودن زیردسته"
                      className="inline-flex min-h-9 items-center gap-1 border border-transparent px-2 font-semibold text-emerald-700 transition-colors hover:border-emerald-200 hover:bg-emerald-50"
                    >
                      <FolderPlus size={12} aria-hidden="true" />
                      زیردسته جدید
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCategory(parent);
                        setCategoryForm({
                          name: parent.name,
                          slug: parent.slug,
                          parentId: "",
                          sortOrder: String(parent.sortOrder),
                          ...getSeoFormFromPayload(parent),
                        });
                        setShowCategoryModal(true);
                      }}
                      aria-label={`ویرایش دسته ${parent.name}`}
                      className="inline-flex min-h-9 items-center gap-1 border border-transparent px-2 font-semibold text-[#B97970] transition-colors hover:border-[#ECE7E3] hover:bg-white"
                    >
                      <Edit size={12} aria-hidden="true" />
                      ویرایش
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(parent.id)}
                      aria-label={`حذف دسته ${parent.name}`}
                      className="inline-flex min-h-9 items-center gap-1 border border-transparent px-2 font-semibold text-red-500 transition-colors hover:border-red-100 hover:bg-red-50"
                    >
                      <Trash2 size={12} aria-hidden="true" />
                      حذف
                    </button>
                  </div>
                </div>

                {/* Subcategories (children list) */}
                {parent.children && parent.children.length > 0 && (
                  <ul className="mt-2 grid grid-cols-1 gap-3 border-r-2 border-[#ECE7E3] pr-3 sm:grid-cols-2 lg:grid-cols-3">
                    {parent.children.map((sub) => (
                      <li
                        key={sub.id}
                        className="sharp-corners flex items-center justify-between gap-2 border border-gray-100 bg-white p-2.5"
                      >
                        <div className="flex min-w-0 flex-col">
                          <span className="truncate">{sub.name}</span>
                          <span dir="ltr" className="truncate font-mono text-[9px] text-gray-400">
                            /{sub.slug}
                          </span>
                        </div>
                        <div className="flex shrink-0 gap-0.5 text-[10px]">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCategory(sub as CategoryPayload);
                              setCategoryForm({
                                name: sub.name,
                                slug: sub.slug,
                                parentId: sub.parentId || "",
                                sortOrder: String(sub.sortOrder),
                                ...getSeoFormFromPayload(sub as CategoryPayload),
                              });
                              setShowCategoryModal(true);
                            }}
                            aria-label={`ویرایش زیر‌دسته ${sub.name}`}
                            className="inline-flex size-9 items-center justify-center text-[#B97970] transition-colors hover:bg-[#FAF8F6]"
                          >
                            <Edit size={13} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCategory(sub.id)}
                            aria-label={`حذف زیر‌دسته ${sub.name}`}
                            className="inline-flex size-9 items-center justify-center text-red-500 transition-colors hover:bg-red-50"
                          >
                            <Trash2 size={13} aria-hidden="true" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* CATEGORY ADD/EDIT MODAL */}
      {showCategoryModal && (
        <AdminModal
          size="sm"
          onClose={() => setShowCategoryModal(false)}
          title={
            editingCategory
              ? "ویرایش مشخصات دسته‌بندی"
              : categoryForm.parentId
                ? "افزودن زیردسته جدید"
                : "ایجاد دسته‌بندی جدید"
          }
          description="اسلاگ در آدرس فروشگاه استفاده می‌شود؛ آن را کوتاه و انگلیسی نگه دارید"
        >
          <form onSubmit={handleSaveCategory} className="space-y-4 text-xs font-light">
              <div className="space-y-1">
                <label className="font-semibold text-black">نام دسته‌بندی (Persian)</label>
                <Input
                  type="text"
                  required
                  placeholder="سوتین توری"
                  value={categoryForm.name}
                  onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })} />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-black">اسلاگ انگلیسی (SEO slug)</label>
                <Input
                  type="text"
                  required
                  placeholder="lace-bras"
                  value={categoryForm.slug}
                  onChange={(e) => setCategoryForm({ ...categoryForm, slug: e.target.value })}
                  className="text-left font-mono" />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-black">دسته‌بندی مادر (بخش والد)</label>
                <select
                  value={categoryForm.parentId}
                  onChange={(e) => setCategoryForm({ ...categoryForm, parentId: e.target.value })}
                  className="w-full border sharp-corners" >
                  <option value="">-- به عنوان دسته‌بندی اصلی (والد اصلی) --</option>
                  {parentOptions.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.depth === 0 ? opt.name : `— ${opt.name}`}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-black">ترتیب چیدمان (سورت عددی)</label>
                <Input
                  type="number"
                  required
                  value={categoryForm.sortOrder}
                  onChange={(e) => setCategoryForm({ ...categoryForm, sortOrder: e.target.value })}
                  className="font-mono" />
              </div>

              {/* SEO Content Management Section */}
              <div className="border-t border-[#ECE7E3] pt-4 space-y-3">
                <h4 className="font-bold text-black text-sm">تنظیمات سئو و محتوای صفحه دسته‌بندی</h4>
                <div className="space-y-1">
                  <label className="font-semibold text-black">عنوان سئو (Title Tag)</label>
                  <Input
                    type="text"
                    placeholder="خرید سوتین زنانه باکیفیت..."
                    value={categoryForm.metaTitle || ""}
                    onChange={(e) => setCategoryForm({ ...categoryForm, metaTitle: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-black">توضیحات متا (Meta Description)</label>
                  <textarea
                    rows={2}
                    placeholder="خرید اینترنتی انواع سوتین زنانه..."
                    value={categoryForm.metaDescription || ""}
                    onChange={(e) => setCategoryForm({ ...categoryForm, metaDescription: e.target.value })}
                    className="w-full border sharp-corners p-2"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-black">متن معرفی کوتاه (Intro Text)</label>
                  <textarea
                    rows={3}
                    placeholder="انتخاب سوتین استاندارد، اساسی‌ترین گام..."
                    value={categoryForm.introText || ""}
                    onChange={(e) => setCategoryForm({ ...categoryForm, introText: e.target.value })}
                    className="w-full border sharp-corners p-2"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-black">عنوان راهنمای خرید (Buying Guide Title)</label>
                  <Input
                    type="text"
                    placeholder="راهنمای تخصصی انتخاب..."
                    value={categoryForm.buyingGuideTitle || ""}
                    onChange={(e) => setCategoryForm({ ...categoryForm, buyingGuideTitle: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-black">متن راهنمای خرید (هر پاراگراف در یک خط جدید)</label>
                  <textarea
                    rows={4}
                    placeholder="برای انتخاب سوتین مناسب، نخستین معیار..."
                    value={categoryForm.buyingGuide || ""}
                    onChange={(e) => setCategoryForm({ ...categoryForm, buyingGuide: e.target.value })}
                    className="w-full border sharp-corners p-2"
                  />
                </div>
              </div>

              {/* FAQ Section */}
              <div className="border-t border-[#ECE7E3] pt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-black text-sm">مدیریت سوالات متداول (FAQ)</h4>
                  <button
                    type="button"
                    onClick={() => {
                      const prevFaqs = categoryForm.faqs || [];
                      setCategoryForm({
                        ...categoryForm,
                        faqs: [
                          ...prevFaqs,
                          { question: "", answer: "", order: prevFaqs.length },
                        ],
                      });
                    }}
                    className="bg-[#1A1A1A] text-white px-3 py-1 text-[11px] sharp-corners font-semibold"
                  >
                    + افزودن سوال متداول
                  </button>
                </div>
                <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                  {(categoryForm.faqs || []).map((faq, index) => (
                    <div key={index} className="border border-[#ECE7E3] bg-white p-3 space-y-2 sharp-corners">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-xs">سوال #{index + 1}</span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={index === 0}
                            onClick={() => {
                              const list = [...(categoryForm.faqs || [])];
                              if (index > 0) {
                                [list[index - 1], list[index]] = [list[index], list[index - 1]];
                                setCategoryForm({ ...categoryForm, faqs: list });
                              }
                            }}
                            className="px-1.5 py-0.5 text-[10px] border disabled:opacity-30"
                          >
                            ▲
                          </button>
                          <button
                            type="button"
                            disabled={index === (categoryForm.faqs || []).length - 1}
                            onClick={() => {
                              const list = [...(categoryForm.faqs || [])];
                              if (index < list.length - 1) {
                                [list[index + 1], list[index]] = [list[index], list[index + 1]];
                                setCategoryForm({ ...categoryForm, faqs: list });
                              }
                            }}
                            className="px-1.5 py-0.5 text-[10px] border disabled:opacity-30"
                          >
                            ▼
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const list = (categoryForm.faqs || []).filter((_, i) => i !== index);
                              setCategoryForm({ ...categoryForm, faqs: list });
                            }}
                            className="text-red-500 text-xs px-1 hover:underline"
                          >
                            حذف
                          </button>
                        </div>
                      </div>
                      <Input
                        type="text"
                        placeholder="صورت سوال..."
                        value={faq.question}
                        onChange={(e) => {
                          const list = [...(categoryForm.faqs || [])];
                          list[index] = { ...list[index], question: e.target.value };
                          setCategoryForm({ ...categoryForm, faqs: list });
                        }}
                      />
                      <textarea
                        rows={2}
                        placeholder="پاسخ تخصصی..."
                        value={faq.answer}
                        onChange={(e) => {
                          const list = [...(categoryForm.faqs || [])];
                          list[index] = { ...list[index], answer: e.target.value };
                          setCategoryForm({ ...categoryForm, faqs: list });
                        }}
                        className="w-full border sharp-corners p-2 text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 pt-4 border-t border-[#ECE7E3]">
                <button
                  type="submit"
                  disabled={loading}
                  className="sharp-corners inline-flex min-h-11 items-center justify-center bg-[#1A1A1A] px-6 text-xs font-semibold text-white transition-colors hover:bg-[#D9A8A0] disabled:cursor-wait disabled:opacity-60"
                >
                  {loading ? "در حال ثبت..." : "ذخیره دسته‌بندی"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowCategoryModal(false)}
                  className="sharp-corners min-h-11 border border-gray-300 px-6 text-xs text-gray-500 transition-colors hover:bg-gray-50"
                >
                  انصراف
                </button>
              </div>
          </form>
        </AdminModal>
      )}
    </>
  );
}
