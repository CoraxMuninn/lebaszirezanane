"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { Edit, FileText, ImageIcon, Plus, Search, Trash2 } from "lucide-react";
import ImageUploader from "@/components/admin/ImageUploader";
import { useAdmin } from "../AdminContext";
import AdminTable from "./shared/AdminTable";
import AdminEmptyState from "./shared/AdminEmptyState";
import AdminSectionHeader from "./shared/AdminSectionHeader";
import AdminModal from "./shared/AdminModal";
import { Input } from "@/components/ui/input";
import { formatIranDate } from "@/lib/formatDate";

const ArticleEditor = dynamic(
  () => import("@/components/admin/rich-text/ArticleEditor"),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-72 animate-pulse border border-[#ECE7E3] bg-[#FAF8F6]" />
    ),
  },
);

/** Articles list and the production article authoring workflow. */
export default function ArticlesTab() {
  const {
    articles,
    categories,
    handleOpenAddArticle,
    handleOpenEditArticle,
    handleDeleteArticle,
    showArticleModal,
    setShowArticleModal,
    editingArticle,
    articleForm,
    setArticleForm,
    handleSaveArticle,
    loading,
  } = useAdmin();
  const [isCoverUploading, setIsCoverUploading] = useState(false);
  const [isEditorImageUploading, setIsEditorImageUploading] = useState(false);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const visibleArticles = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return articles.filter((article) => {
      if (
        needle &&
        !`${article.title} ${article.slug}`.toLowerCase().includes(needle)
      )
        return false;
      if (statusFilter && article.publishStatus !== statusFilter) return false;
      return true;
    });
  }, [articles, query, statusFilter]);

  const isUploading = isCoverUploading || isEditorImageUploading;
  const canSubmit =
    !loading &&
    !isUploading &&
    Boolean(
      articleForm.featuredImage &&
      articleForm.content &&
      articleForm.categoryId,
    );

  return (
    <>
      <div className="space-y-5">
        <AdminSectionHeader
          title="مقالات مجله و راهنماهای فعال"
          description="مدیریت تصویر شاخص، محتوای غنی، وضعیت انتشار و اطلاعات سئو"
          action={
            <button
              type="button"
              onClick={handleOpenAddArticle}
              disabled={categories.length === 0}
              className="flex min-h-11 items-center justify-center gap-1 bg-[#1A1A1A] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#D9A8A0] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={14} aria-hidden="true" />
              ایجاد مقاله جدید
            </button>
          }
        />

        {categories.length === 0 && (
          <p
            className="border border-amber-200 bg-amber-50 p-3 text-[11px] text-amber-800"
            role="status"
          >
            پیش از ایجاد مقاله، حداقل یک دسته‌بندی بسازید.
          </p>
        )}

        {articles.length > 0 && (
          <div className="grid gap-2 border border-[#ECE7E3] bg-[#FAF8F6] p-3 sm:grid-cols-[1fr_12rem]">
            <label className="relative">
              <span className="sr-only">جست‌وجوی مقاله</span>
              <Search
                size={14}
                aria-hidden="true"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="جست‌وجوی عنوان یا اسلاگ مقاله"
                className="w-full border bg-white pr-7! pl-3"
              />
            </label>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="فیلتر وضعیت انتشار مقاله"
              className="border bg-white"
            >
              <option value="">همه وضعیت‌ها</option>
              <option value="Published">منتشر شده</option>
              <option value="Scheduled">زمان‌بندی شده</option>
              <option value="Draft">پیش‌نویس</option>
            </select>
          </div>
        )}

        {articles.length === 0 ? (
          <AdminEmptyState
            title="هیچ مقاله‌ای ثبت نشده است"
            description="اولین راهنمای مجله را بنویسید تا در بخش بلاگ نمایش داده شود."
          />
        ) : visibleArticles.length === 0 ? (
          <AdminEmptyState
            title="مقاله‌ای مطابق فیلترها یافت نشد"
            description="عبارت جست‌وجو یا وضعیت انتشار را تغییر دهید."
          />
        ) : (
          <AdminTable
            caption="فهرست مقالات مجله با دسته، وضعیت انتشار و آخرین تغییر"
            headers={[
              { label: "عنوان مقاله" },
              { label: "دسته متناظر" },
              { label: "وضعیت انتشار" },
              { label: "آخرین تغییر" },
              { label: "عملیات", className: "text-left" },
            ]}
          >
            {visibleArticles.map((article) => (
              <tr
                key={article.id}
                className="transition-colors hover:bg-[#FAF8F6]/60"
              >
                <td className="max-w-xs p-3 font-semibold text-[#1A1A1A]">
                  <span className="block truncate">{article.title}</span>
                  <span
                    className="mt-0.5 block truncate font-mono text-[9px] font-normal text-gray-400"
                    dir="ltr"
                  >
                    /blog/{article.slug}
                  </span>
                </td>
                <td className="p-3">{article.category?.name || "عمومی"}</td>
                <td className="p-3">
                  {article.publishStatus === "Published" ? (
                    <span className="bg-green-50 px-2 py-0.5 text-[10px] font-semibold text-green-700">
                      منتشر شده
                    </span>
                  ) : article.publishStatus === "Scheduled" ? (
                    <span className="bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                      زمان‌بندی شده
                    </span>
                  ) : (
                    <span className="bg-gray-50 px-2 py-0.5 text-[10px] font-semibold text-gray-500">
                      پیش‌نویس
                    </span>
                  )}
                </td>
                <td className="p-3 font-mono">
                  {formatIranDate(article.updatedAt)}
                </td>
                <td className="p-3 text-left">
                  <div className="flex justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => handleOpenEditArticle(article)}
                      aria-label={`ویرایش مقاله ${article.title}`}
                      className="inline-flex min-h-9 items-center gap-1 border border-transparent px-2 text-[#B97970] transition-colors hover:border-[#ECE7E3] hover:bg-white"
                    >
                      <Edit size={12} aria-hidden="true" />
                      ویرایش
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteArticle(article.id)}
                      aria-label={`حذف مقاله ${article.title}`}
                      className="inline-flex min-h-9 items-center gap-1 border border-transparent px-2 text-red-500 transition-colors hover:border-red-100 hover:bg-red-50"
                    >
                      <Trash2 size={12} aria-hidden="true" />
                      حذف
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </AdminTable>
        )}
      </div>

      {showArticleModal && (
        <AdminModal
          size="xl"
          className="max-w-6xl"
          onClose={() => {
            if (!loading && !isUploading) setShowArticleModal(false);
          }}
          icon={
            <FileText size={18} className="text-[#B97970]" aria-hidden="true" />
          }
          title={editingArticle ? "ویرایش مقاله مجله" : "تحریر مقاله جدید"}
          description="محتوا به‌صورت HTML تمیز ذخیره می‌شود و تصاویر مستقیماً در UploadThing قرار می‌گیرند."
        >
          <form
            onSubmit={handleSaveArticle}
            className="space-y-6 text-xs font-light"
          >
            <section
              className="space-y-4"
              aria-labelledby="article-main-information"
            >
              <h4
                id="article-main-information"
                className="flex items-center gap-1.5 text-xs font-bold text-[#1A1A1A] dark:text-white"
              >
                <FileText size={14} className="text-[#D9A8A0]" />
                اطلاعات اصلی
              </h4>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-1">
                  <label
                    htmlFor="article-title"
                    className="font-semibold text-black dark:text-gray-100"
                  >
                    عنوان اصلی مقاله
                  </label>
                  <Input
                    id="article-title"
                    type="text"
                    required
                    maxLength={180}
                    value={articleForm.title}
                    onChange={(event) =>
                      setArticleForm({
                        ...articleForm,
                        title: event.target.value,
                      })
                    }
                    className="dark:border-white/15 dark:bg-white/5 dark:/10"
                  />
                </div>
                <div className="space-y-1">
                  <label
                    htmlFor="article-slug"
                    className="font-semibold text-black dark:text-gray-100"
                  >
                    اسلاگ انگلیسی یکتا
                  </label>
                  <Input
                    id="article-slug"
                    type="text"
                    required
                    maxLength={160}
                    pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                    placeholder="complete-bra-size-guide"
                    value={articleForm.slug}
                    onChange={(event) =>
                      setArticleForm({
                        ...articleForm,
                        slug: event.target.value
                          .toLowerCase()
                          .replace(/[^a-z0-9-]/g, ""),
                      })
                    }
                    dir="ltr"
                    className="text-left font-mono dark:border-white/15 dark:bg-white/5 dark:/10"
                  />
                </div>
                <div className="space-y-1">
                  <label
                    htmlFor="article-category"
                    className="font-semibold text-black dark:text-gray-100"
                  >
                    دسته‌بندی
                  </label>
                  <select
                    id="article-category"
                    required
                    value={articleForm.categoryId}
                    onChange={(event) =>
                      setArticleForm({
                        ...articleForm,
                        categoryId: event.target.value,
                      })
                    }
                    className="w-full border dark:border-white/15 dark:bg-white/5"
                  >
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label
                    htmlFor="article-status"
                    className="font-semibold text-black dark:text-gray-100"
                  >
                    وضعیت انتشار
                  </label>
                  <select
                    id="article-status"
                    value={articleForm.publishStatus}
                    onChange={(event) =>
                      setArticleForm({
                        ...articleForm,
                        publishStatus: event.target.value,
                      })
                    }
                    className="w-full border dark:border-white/15 dark:bg-white/5"
                  >
                    <option value="Draft">پیش‌نویس</option>
                    <option value="Published">منتشر شده</option>
                    {articleForm.publishStatus === "Scheduled" && (
                      <option value="Scheduled">زمان‌بندی شده</option>
                    )}
                  </select>
                </div>
              </div>
              <div className="space-y-1">
                <label
                  htmlFor="article-excerpt"
                  className="font-semibold text-black dark:text-gray-100"
                >
                  چکیده کوتاه مقاله
                </label>
                <textarea
                  id="article-excerpt"
                  rows={3}
                  required
                  maxLength={500}
                  placeholder="خلاصه‌ای برای کارت مقاله و نتایج جست‌وجو..."
                  value={articleForm.excerpt}
                  onChange={(event) =>
                    setArticleForm({
                      ...articleForm,
                      excerpt: event.target.value,
                    })
                  }
                  className="w-full resize-y border leading-relaxed dark:border-white/15 dark:bg-white/5 dark:/10"
                />
                <span
                  className="block text-left text-[9px] text-gray-400"
                  dir="ltr"
                >
                  {articleForm.excerpt.length}/500
                </span>
              </div>
            </section>

            <section
              className="space-y-3 border-t border-[#ECE7E3] pt-5 dark:border-white/10"
              aria-labelledby="article-cover-title"
            >
              <div>
                <h4
                  id="article-cover-title"
                  className="flex items-center gap-1.5 text-xs font-bold text-[#1A1A1A] dark:text-white"
                >
                  <ImageIcon size={14} className="text-[#D9A8A0]" />
                  تصویر شاخص مقاله
                </h4>
                <p className="mt-1 text-[10px] text-gray-500 dark:text-gray-400">
                  تصویر پس از بارگذاری در CDN نمایش داده می‌شود. برای تغییر،
                  گزینه «جایگزینی» را انتخاب کنید.
                </p>
              </div>
              <ImageUploader
                value={articleForm.featuredImage}
                multiple={false}
                label="فایل تصویر شاخص (حداکثر ۴ مگابایت)"
                onImageUpload={(url) =>
                  setArticleForm((previous) => ({
                    ...previous,
                    featuredImage: url,
                  }))
                }
                onRemove={() =>
                  setArticleForm((previous) => ({
                    ...previous,
                    featuredImage: "",
                  }))
                }
                onUploadingChange={setIsCoverUploading}
              />
            </section>

            <section
              className="space-y-3 border-t border-[#ECE7E3] pt-5 dark:border-white/10"
              aria-labelledby="article-content-title"
            >
              <div>
                <h4
                  id="article-content-title"
                  className="text-xs font-bold text-[#1A1A1A] dark:text-white"
                >
                  محتوای مقاله
                </h4>
                <p className="mt-1 text-[10px] text-gray-500 dark:text-gray-400">
                  تصویر را می‌توانید از نوار ابزار انتخاب کنید یا مستقیماً داخل
                  متن بکشید و رها کنید.
                </p>
              </div>
              <ArticleEditor
                value={articleForm.content}
                onChange={(content) =>
                  setArticleForm((previous) => ({ ...previous, content }))
                }
                onUploadingChange={setIsEditorImageUploading}
              />
            </section>

            <section
              className="space-y-4 border-t border-[#ECE7E3] pt-5 dark:border-white/10"
              aria-labelledby="article-seo-title"
            >
              <h4
                id="article-seo-title"
                className="flex items-center gap-1.5 text-xs font-bold text-[#1A1A1A] dark:text-white"
              >
                <Search size={14} className="text-[#D9A8A0]" />
                تنظیمات موتور جست‌وجو
              </h4>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-1">
                  <label
                    htmlFor="article-meta-title"
                    className="font-semibold text-black dark:text-gray-100"
                  >
                    عنوان متا
                  </label>
                  <Input
                    id="article-meta-title"
                    type="text"
                    maxLength={70}
                    value={articleForm.metaTitle}
                    onChange={(event) =>
                      setArticleForm({
                        ...articleForm,
                        metaTitle: event.target.value,
                      })
                    }
                    className="dark:border-white/15 dark:bg-white/5"
                  />
                </div>
                <div className="space-y-1">
                  <label
                    htmlFor="article-canonical"
                    className="font-semibold text-black dark:text-gray-100"
                  >
                    نشانی Canonical
                  </label>
                  <Input
                    id="article-canonical"
                    type="url"
                    maxLength={500}
                    placeholder="https://lebaszirzanane.ir/blog/..."
                    value={articleForm.canonicalUrl}
                    onChange={(event) =>
                      setArticleForm({
                        ...articleForm,
                        canonicalUrl: event.target.value,
                      })
                    }
                    dir="ltr"
                    className="text-left font-mono dark:border-white/15 dark:bg-white/5"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label
                  htmlFor="article-meta-description"
                  className="font-semibold text-black dark:text-gray-100"
                >
                  توضیح متا
                </label>
                <textarea
                  id="article-meta-description"
                  rows={2}
                  maxLength={170}
                  value={articleForm.metaDescription}
                  onChange={(event) =>
                    setArticleForm({
                      ...articleForm,
                      metaDescription: event.target.value,
                    })
                  }
                  className="w-full resize-y border dark:border-white/15 dark:bg-white/5"
                />
              </div>
              <label className="flex w-fit cursor-pointer items-center gap-2 font-semibold text-black dark:text-gray-100">
                <input
                  type="checkbox"
                  checked={articleForm.indexStatus}
                  onChange={(event) =>
                    setArticleForm({
                      ...articleForm,
                      indexStatus: event.target.checked,
                    })
                  }
                  className="size-4 accent-[#D9A8A0]"
                />
                اجازه ایندکس شدن مقاله توسط موتورهای جست‌وجو
              </label>
            </section>

            <div className="sticky bottom-0 z-20 flex flex-col-reverse gap-2 border-t border-[#ECE7E3] bg-white/95 py-4 backdrop-blur-sm dark:border-white/10 dark:bg-[#1A1A1A]/95 sm:flex-row">
              <button
                type="submit"
                disabled={!canSubmit}
                className="bg-[#1A1A1A] px-8 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#D9A8A0] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#D9A8A0] dark:text-[#1A1A1A]"
              >
                {loading
                  ? "در حال ذخیره..."
                  : isUploading
                    ? "در انتظار تکمیل بارگذاری..."
                    : editingArticle
                      ? "ذخیره تغییرات مقاله"
                      : articleForm.publishStatus === "Published"
                        ? "ذخیره و انتشار مقاله"
                        : "ذخیره پیش‌نویس"}
              </button>
              <button
                type="button"
                onClick={() => setShowArticleModal(false)}
                disabled={loading || isUploading}
                className="border border-gray-300 px-8 py-3 text-xs text-gray-500 transition-colors hover:bg-gray-50 disabled:opacity-50 dark:border-white/15 dark:hover:bg-white/5"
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
