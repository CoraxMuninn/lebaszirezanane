"use client";
import Image from "next/image";

import React, { useDeferredValue, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import {
  Plus,
  Edit,
  Trash2,
  X,
  Camera,
  Layers,
  Search,
  ExternalLink,
} from "lucide-react";
import ImageUploader from "@/components/admin/ImageUploader";
import { useAdmin } from "../AdminContext";
import AdminTable from "./shared/AdminTable";
import AdminEmptyState from "./shared/AdminEmptyState";
import AdminSectionHeader from "./shared/AdminSectionHeader";
import AdminModal from "./shared/AdminModal";
import { Input } from "@/components/ui/input";

const ArticleEditor = dynamic(
  () => import("@/components/admin/rich-text/ArticleEditor"),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-72 animate-pulse border border-[#ECE7E3] bg-[#FAF8F6]" />
    ),
  },
);
import type { ProductVariantForm, ProductVariantSize } from "@/lib/types";
import { calculateProductStock, getStockLevel } from "@/lib/inventory";
import {
  normalizeProductColorInput,
  resolveProductColor,
  resolveProductVariantColor,
} from "@/lib/productColors";
import ColorSwatch from "@/components/product/ColorSwatch";
import { formatToman, formatCount } from "@/lib/formatPrice";

function stockBadgeClass(stock: number): string {
  const level = getStockLevel(stock);
  if (level === "critical") return "bg-red-50 text-red-700";
  if (level === "low") return "bg-orange-50 text-orange-700";
  if (level === "attention") return "bg-yellow-50 text-yellow-700";
  return "bg-green-50 text-green-700";
}

/** TAB 2 — Products list + the add/edit product modal. */
export default function ProductsTab() {
  const {
    products,
    handleOpenAddProduct,
    handleOpenEditProduct,
    handleDeleteProduct,
    // modal
    showProductModal,
    setShowProductModal,
    editingProduct,
    productForm,
    setProductForm,
    categories,
    handleSaveProduct,
    handleAddImageUrl,
    handleRemoveImageUrl,
    handleMoveImage,
    activeColorForSizeAdd,
    setActiveColorForSizeAdd,
    handleAddColorVariant,
    handleRemoveColorVariant,
    newColorInput,
    setNewColorInput,
    handleAddSizeToColor,
    newSizeInput,
    setNewSizeInput,
    handleRemoveSizeFromColor,
    handleUpdateStockQuantity,
    loading,
  } = useAdmin();
  const formStock = calculateProductStock(productForm.variants);
  const resolvedDraftColor = resolveProductColor(newColorInput.color);
  const normalizedDraftColor = normalizeProductColorInput(newColorInput.color);

  // Client-side triage of the (already loaded) product list. No API/DB change:
  // it only narrows what the admin is looking at, which matters as soon as the
  // catalogue passes a couple of screens' worth of rows.
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");

  // Two-step category picker state: the selected MAIN category drives which
  // subcategories are offered. Synced to the product being edited when the
  // modal opens so the form loads with the correct parent/subcategory
  // preselected. Uses the render-time state-adjustment pattern (same as
  // MobileMenuDrawer) instead of an effect.
  const [prevModalOpen, setPrevModalOpen] = useState(false);
  const [productCategoryParentId, setProductCategoryParentId] = useState("");
  if (prevModalOpen !== showProductModal) {
    setPrevModalOpen(showProductModal);
    if (showProductModal) {
      // Resolve the ROOT category the edited product belongs to by walking the
      // parentId chain. The main-category dropdown only lists root categories,
      // so the selected parent must always be a root id (never a child).
      const currentId = productForm.categoryId;
      const byId = new Map(categories.map((cat) => [cat.id, cat]));
      let cursor = currentId ? byId.get(currentId) : undefined;
      let rootId = cursor?.id ?? "";
      while (cursor?.parentId && byId.has(cursor.parentId)) {
        cursor = byId.get(cursor.parentId);
        rootId = cursor?.id ?? rootId;
      }
      setProductCategoryParentId(rootId || categories[0]?.id || "");
    }
  }

  const selectedParent = useMemo(
    () => categories.find((c) => c.id === productCategoryParentId) ?? null,
    [categories, productCategoryParentId],
  );

  // Only first-level / root categories (parentId === null) are offered in the
  // "main category" dropdown. Child/nested categories are reachable through the
  // subcategory dropdown that is driven by the chosen parent, so they never
  // appear as standalone options. The full `categories` list is still used for
  // the product-list filter (which shows the hierarchy indented) and for
  // resolving an edited product's current parent.
  const rootCategories = useMemo(
    () => categories.filter((category) => !category.parentId),
    [categories],
  );
  const [statusFilter, setStatusFilter] = useState("");
  const deferredQuery = useDeferredValue(query);

  const visibleProducts = useMemo(() => {
    const needle = deferredQuery.trim().toLowerCase();
    return products.filter((product) => {
      if (
        needle &&
        !`${product.title} ${product.slug}`.toLowerCase().includes(needle)
      )
        return false;
      if (categoryFilter && product.categoryId !== categoryFilter) return false;
      if (statusFilter === "published" && !product.published) return false;
      if (statusFilter === "draft" && product.published) return false;
      if (statusFilter === "featured" && !product.featured) return false;
      if (statusFilter === "out" && product.stock > 0) return false;
      return true;
    });
  }, [products, deferredQuery, categoryFilter, statusFilter]);

  const isFiltered = Boolean(query || categoryFilter || statusFilter);

  const addButton = (
    <button
      type="button"
      onClick={handleOpenAddProduct}
      className="sharp-corners flex min-h-11 items-center justify-center gap-1 bg-[#1A1A1A] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#D9A8A0]"
    >
      <Plus size={14} aria-hidden="true" />
      افزودن محصول جدید
    </button>
  );

  return (
    <>
      <div className="space-y-5">
        <AdminSectionHeader
          title="آرشیو محصولات فروشگاه"
          description="جست‌وجو، فیلتر و ویرایش شناسنامه، تصاویر و موجودی محصولات"
          action={addButton}
        />

        <div className="grid gap-2 border border-[#ECE7E3] bg-[#FAF8F6] p-3 sm:grid-cols-2 xl:grid-cols-[1fr_12rem_12rem]">
          <label className="relative">
            <span className="sr-only">جست‌وجوی محصول</span>
            <Search
              size={14}
              aria-hidden="true"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="جست‌وجوی عنوان یا اسلاگ محصول"
              className="w-full border bg-white pr-7! pl-3"
            />
          </label>
          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            aria-label="فیلتر دسته‌بندی محصولات"
            className="border bg-white"
          >
            <option value="">همه دسته‌ها</option>
            {categories.map((cat) => (
              <React.Fragment key={cat.id}>
                <option value={cat.id}>{cat.name}</option>
                {cat.children?.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    -- {sub.name}
                  </option>
                ))}
              </React.Fragment>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="فیلتر وضعیت محصولات"
            className="border bg-white"
          >
            <option value="">همه وضعیت‌ها</option>
            <option value="published">منتشر شده</option>
            <option value="draft">پیش‌نویس</option>
            <option value="featured">ویژه</option>
            <option value="out">ناموجود</option>
          </select>
        </div>

        <p className="text-[10px] text-gray-500" aria-live="polite">
          نمایش {formatCount(visibleProducts.length)} از{" "}
          {formatCount(products.length)} محصول
        </p>

        {products.length === 0 ? (
          <AdminEmptyState
            title="هیچ محصولی ثبت نشده است"
            description="برای افزودن اولین محصول روی دکمه زیر کلیک کنید."
            action={addButton}
          />
        ) : visibleProducts.length === 0 ? (
          <AdminEmptyState
            title="محصولی مطابق فیلترها یافت نشد"
            description="عبارت جست‌وجو یا فیلترها را تغییر دهید."
            action={
              isFiltered ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setCategoryFilter("");
                    setStatusFilter("");
                  }}
                  className="min-h-11 border border-[#ECE7E3] bg-white px-4 text-xs font-semibold text-[#1A1A1A] transition-colors hover:border-[#D9A8A0] hover:text-[#B97970]"
                >
                  حذف فیلترها
                </button>
              ) : undefined
            }
          />
        ) : (
          <AdminTable
            caption="فهرست محصولات به همراه دسته، قیمت، موجودی و وضعیت انتشار"
            headers={[
              { label: "عنوان محصول" },
              { label: "دسته محصول" },
              { label: "قیمت مبنا (تومان)" },
              { label: "موجودی کل" },
              { label: "وضعیت نمایش" },
              { label: "عملیات ادمین", className: "text-left" },
            ]}
          >
            {visibleProducts.map((p) => (
              <tr
                key={p.id}
                className="transition-colors hover:bg-[#FAF8F6]/60"
              >
                <td className="p-3 font-semibold text-[#1A1A1A]">
                  <span className="block max-w-64 truncate" title={p.title}>
                    {p.title}
                  </span>
                  <a
                    href={`/product/${p.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1 font-mono text-[9px] font-normal text-gray-400 transition-colors hover:text-[#B97970]"
                  >
                    <ExternalLink size={9} aria-hidden="true" />
                    {p.slug}
                  </a>
                </td>
                <td className="p-3">{p.category?.name || "بدون دسته"}</td>
                <td className="p-3 font-mono">{formatToman(p.basePrice)}</td>
                <td className="p-3">
                  <span
                    className={`inline-flex min-w-12 justify-center px-2 py-0.5 font-mono text-[10px] font-semibold ${stockBadgeClass(p.stock)}`}
                  >
                    {formatCount(p.stock)} عدد
                  </span>
                </td>
                <td className="p-3">
                  <div className="flex flex-wrap items-center gap-1">
                    {p.published ? (
                      <span className="sharp-corners bg-green-50 px-2 py-0.5 text-[10px] font-semibold text-green-700">
                        منتشر شده
                      </span>
                    ) : (
                      <span className="sharp-corners bg-gray-50 px-2 py-0.5 text-[10px] font-semibold text-gray-400">
                        پیش‌نویس
                      </span>
                    )}
                    {p.featured && (
                      <span className="sharp-corners bg-[#FAF8F6] px-2 py-0.5 text-[10px] font-semibold text-[#B97970]">
                        ویژه
                      </span>
                    )}
                  </div>
                </td>
                <td className="p-3 text-left">
                  <div className="flex justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => handleOpenEditProduct(p)}
                      aria-label={`ویرایش ${p.title}`}
                      className="inline-flex min-h-9 items-center gap-1 border border-transparent px-2 text-[#B97970] transition-colors hover:border-[#ECE7E3] hover:bg-white"
                    >
                      <Edit size={12} aria-hidden="true" />
                      ویرایش
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(p.id)}
                      aria-label={`حذف ${p.title}`}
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

      {/* PRODUCT ADD/EDIT POPUP MODAL (Completely Upgraded Visual Variant and Image Manager UI!) */}
      {showProductModal && (
        <AdminModal
          size="lg"
          onClose={() => setShowProductModal(false)}
          icon={
            <Layers size={18} className="text-[#D9A8A0]" aria-hidden="true" />
          }
          title={editingProduct ? "ویرایش شناسنامه محصول" : "افزودن محصول جدید"}
          description="اطلاعات پایه، گالری تصاویر هر رنگ، ماتریس موجودی و تنظیمات سئو"
        >
          <form
            onSubmit={handleSaveProduct}
            className="space-y-6 text-xs font-light"
          >
            {/* Core Text Info Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-semibold text-black">
                  عنوان محصول (فارسی)
                </label>
                <Input
                  type="text"
                  required
                  value={productForm.title}
                  onChange={(e) =>
                    setProductForm({ ...productForm, title: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-black">
                  اسلاگ انگلیسی (SEO Friendly URL)
                </label>
                <Input
                  type="text"
                  required
                  placeholder="french-lace-bra"
                  value={productForm.slug}
                  onChange={(e) =>
                    setProductForm({ ...productForm, slug: e.target.value })
                  }
                  className="text-left font-mono"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-black">
                  دسته اصلی (والد)
                </label>
                <select
                  value={productCategoryParentId}
                  onChange={(e) => {
                    const parentId = e.target.value;
                    setProductCategoryParentId(parentId);
                    // Default the saved category to the main category itself;
                    // the subcategory select below can narrow it further.
                    setProductForm({ ...productForm, categoryId: parentId });
                  }}
                  className="w-full border sharp-corners"
                >
                  <option value="">-- انتخاب دسته اصلی --</option>
                  {rootCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-black">
                  زیردسته (فقط زیردسته‌های دسته اصلی)
                </label>
                <select
                  value={productForm.categoryId}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      categoryId: e.target.value,
                    })
                  }
                  disabled={!selectedParent}
                  className="w-full border sharp-corners"
                >
                  {selectedParent ? (
                    <>
                      <option value={selectedParent.id}>
                        {selectedParent.name} (خود دسته اصلی)
                      </option>
                      {(selectedParent.children ?? []).map((sub) => (
                        <option key={sub.id} value={sub.id}>
                          {sub.name}
                        </option>
                      ))}
                      {/* Safety: if the loaded product belongs to a category
                            outside this parent's children (e.g. deeper tree),
                            keep it selectable so editing never loses it. */}
                      {productForm.categoryId &&
                        productForm.categoryId !== selectedParent.id &&
                        !(selectedParent.children ?? []).some(
                          (ch) => ch.id === productForm.categoryId,
                        ) && (
                          <option value={productForm.categoryId}>
                            {editingProduct?.category?.name ||
                              productForm.categoryId}{" "}
                            (دسته فعلی)
                          </option>
                        )}
                    </>
                  ) : (
                    <option value="">
                      -- ابتدا دسته اصلی را انتخاب کنید --
                    </option>
                  )}
                </select>
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-black">
                  قیمت مبنا (Toman)
                </label>
                <Input
                  type="number"
                  required
                  value={productForm.basePrice}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      basePrice: e.target.value,
                    })
                  }
                  className="font-mono"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-black">
                توضیحات تفصیلی محصول
              </label>
              <ArticleEditor
                value={productForm.description}
                onChange={(html: string) =>
                  setProductForm({ ...productForm, description: html })
                }
              />
            </div>

            {/* 2. UPGRADED IMAGE & GALLERY MANAGEMENT (Per Color Variant!) */}
            <div className="border border-[#ECE7E3] p-4 bg-[#FAF8F6] sharp-corners space-y-4">
              <span className="font-bold text-xs text-[#1A1A1A] flex items-center gap-1">
                <Camera size={15} className="text-[#D9A8A0]" />
                مدیریت تصاویر و آلبوم عکس گالری
              </span>

              <div className="space-y-4">
                {productForm.variants.map(
                  (v: ProductVariantForm, idx: number) => {
                    const albumColor = resolveProductVariantColor(v);
                    const albumColorLabel =
                      albumColor?.source === "hex" ? albumColor.color : v.color;
                    return (
                      <div
                        key={idx}
                        className="border border-white p-3 bg-white sharp-corners space-y-3 shadow-sm"
                      >
                        <div className="flex justify-between items-center border-b border-gray-50 pb-1.5">
                          <span className="font-semibold text-[#1A1A1A]">
                            آلبوم تصاویر رنگ:{" "}
                            <strong className="text-[#D9A8A0]">
                              {v.colorName} ({albumColorLabel})
                            </strong>
                          </span>
                        </div>

                        {/* Image previews and deletion */}
                        <div className="flex flex-wrap gap-3">
                          {v.images.map((imgUrl: string, imgIdx: number) => (
                            <div
                              key={imgIdx}
                              className="w-16 h-20 bg-gray-50 border border-[#ECE7E3] relative sharp-corners overflow-hidden group"
                            >
                              <Image
                                src={imgUrl}
                                alt={`${productForm.title || "محصول"} - ${v.colorName}`}
                                fill
                                sizes="64px"
                                className="w-full h-full object-cover"
                              />

                              {/* Visual Reordering Arrows on hover */}
                              <div className="absolute top-1 left-1 right-1 flex justify-between opacity-0 group-hover:opacity-100 transition-opacity z-10">
                                <button
                                  type="button"
                                  disabled={imgIdx === 0}
                                  onClick={() =>
                                    handleMoveImage(v.color, imgIdx, "left")
                                  }
                                  className="bg-white/90 p-0.5 border border-[#ECE7E3] text-[#1A1A1A] disabled:opacity-30 cursor-pointer text-[8px]"
                                >
                                  ◀
                                </button>
                                <button
                                  type="button"
                                  disabled={imgIdx === v.images.length - 1}
                                  onClick={() =>
                                    handleMoveImage(v.color, imgIdx, "right")
                                  }
                                  className="bg-white/90 p-0.5 border border-[#ECE7E3] text-[#1A1A1A] disabled:opacity-30 cursor-pointer text-[8px]"
                                >
                                  ▶
                                </button>
                              </div>

                              <button
                                type="button"
                                onClick={() =>
                                  handleRemoveImageUrl(v.color, imgIdx)
                                }
                                className="absolute inset-0 bg-red-600/75 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer pt-6"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          ))}

                          {/* Add image uploader (UploadThing Visual Simulation) */}
                          <div className="flex-grow">
                            <ImageUploader
                              onImageUpload={(url) =>
                                handleAddImageUrl(v.color, url)
                              }
                              label="آپلود مستقیم فایل عکس گالری"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  },
                )}
              </div>
            </div>

            {/* 3. PRODUCT VARIANT VISUAL EDITOR (REPLACES RAW JSON MATRIX TEXTAREA!) */}
            <div className="border border-[#ECE7E3] p-4 bg-[#FAF8F6] sharp-corners space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ECE7E3] pb-2">
                <span className="flex items-center gap-1 text-xs font-bold text-[#1A1A1A]">
                  <Layers size={15} className="text-[#D9A8A0]" />
                  مدیریت بصری انبار کالا (ماتریس رنگ و سایزبندی)
                </span>
                <span className="bg-white px-3 py-1 text-[10px] font-semibold text-[#1A1A1A] shadow-sm">
                  موجودی کل محصول:{" "}
                  <strong className="font-mono text-[#B97970]">
                    {formatCount(formStock)}
                  </strong>{" "}
                  عدد
                </span>
              </div>

              {/* Colors block */}
              <div className="space-y-3">
                <h4 className="font-semibold text-[#1A1A1A]">
                  ۱. تعریف رنگ‌های محصول:
                </h4>
                <div className="flex flex-wrap gap-2.5">
                  {productForm.variants.map((variant: ProductVariantForm) => {
                    const resolvedColor = resolveProductVariantColor(variant);
                    const colorLabel =
                      resolvedColor?.source === "hex"
                        ? resolvedColor.color
                        : variant.color;
                    return (
                      <div
                        key={variant.color}
                        className={`flex items-center gap-2 border px-3.5 py-1.5 text-xs transition-colors ${
                          activeColorForSizeAdd === variant.color
                            ? "border-[#D9A8A0] bg-white font-bold text-[#B97970] shadow-sm"
                            : "border-[#ECE7E3] bg-white text-gray-500"
                        }`}
                      >
                        {resolvedColor && (
                          <ColorSwatch
                            value={resolvedColor.color}
                            hoverValue={resolvedColor.hoverColor}
                            label={`${variant.colorName} (${resolvedColor.key}-500)`}
                            className="size-4 shrink-0"
                          />
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            setActiveColorForSizeAdd(variant.color)
                          }
                          className="text-right hover:underline"
                        >
                          {variant.colorName} ({colorLabel})
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleRemoveColorVariant(variant.color)
                          }
                          className="text-red-500 hover:text-red-700"
                          aria-label={`حذف رنگ ${variant.colorName}`}
                        >
                          <X size={12} />
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* Add Color Sub-Form */}
                <div className="mt-2 max-w-2xl space-y-2 border border-gray-100 bg-white p-3">
                  <div className="flex flex-col items-stretch gap-2.5 sm:flex-row sm:items-end">
                    <label className="flex-1 space-y-1">
                      <span className="block text-[10px] text-gray-500">
                        کلید رنگ (Tailwind یا Hex)
                      </span>
                      <input
                        type="text"
                        placeholder="emerald، rose-400 یا #D9A8A0"
                        value={newColorInput.color}
                        onChange={(event) =>
                          setNewColorInput({
                            ...newColorInput,
                            color: event.target.value.toLowerCase(),
                          })
                        }
                        dir="ltr"
                        spellCheck={false}
                        className={`w-full border bg-[#FAF8F6] p-2 font-mono outline-none transition-colors ${
                          newColorInput.color && !resolvedDraftColor
                            ? "border-red-300 focus:border-red-500 focus:ring-red-300"
                            : "border-[#ECE7E3]"
                        }`}
                      />
                    </label>
                    <label className="flex-1 space-y-1">
                      <span className="block text-[10px] text-gray-500">
                        نام نمایشی
                      </span>
                      <input
                        type="text"
                        placeholder="مثلاً سبز زمردی"
                        value={newColorInput.colorName}
                        onChange={(event) =>
                          setNewColorInput({
                            ...newColorInput,
                            colorName: event.target.value,
                          })
                        }
                        className="w-full border"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={handleAddColorVariant}
                      disabled={
                        !resolvedDraftColor || !newColorInput.colorName.trim()
                      }
                      className="bg-[#1A1A1A] px-4 py-2.5 text-white hover:bg-[#D9A8A0] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      + افزودن رنگ
                    </button>
                  </div>

                  {resolvedDraftColor ? (
                    <div
                      className="flex items-center gap-2.5 bg-[#FAF8F6] px-2.5 py-2 text-[10px] text-gray-600"
                      role="status"
                    >
                      <ColorSwatch
                        value={resolvedDraftColor.color}
                        hoverValue={resolvedDraftColor.hoverColor}
                        label={`پیش‌نمایش رنگ ${resolvedDraftColor.color}`}
                        className="size-6 shrink-0 shadow-sm ring-1 ring-black/10"
                      />
                      <span className="font-mono" dir="ltr">
                        {resolvedDraftColor.source === "hex"
                          ? `${resolvedDraftColor.color} · hover ${resolvedDraftColor.hoverColor}`
                          : `${resolvedDraftColor.key}-500 · ${resolvedDraftColor.color} / ${resolvedDraftColor.hoverColor}`}
                      </span>
                      <span className="ms-auto shrink-0 bg-white px-1.5 py-0.5 text-[9px] font-semibold text-[#B97970] border border-[#ECE7E3]">
                        {resolvedDraftColor.source === "hex"
                          ? "رنگ سفارشی Hex"
                          : resolvedDraftColor.source === "tailwind"
                            ? "پالت Tailwind"
                            : "پالت مد"}
                      </span>
                    </div>
                  ) : newColorInput.color ? (
                    <p
                      className="text-[10px] font-semibold text-red-600"
                      role="alert"
                    >
                      «{normalizedDraftColor}» رنگ معتبری نیست. یک نام رنگ
                      Tailwind (مانند emerald یا rose) یا یک کد Hex معتبر (مانند
                      #D9A8A0) وارد کنید.
                    </p>
                  ) : (
                    <p className="text-[9px] text-gray-400">
                      نام‌های انگلیسی/فارسی (مانند emerald، سبز زمردی، رزگلد) و
                      کدهای Hex (مانند #D9A8A0 یا D9A8A0) پشتیبانی می‌شوند.
                    </p>
                  )}
                </div>
              </div>

              {/* Sizes and stock blocks per active color */}
              {activeColorForSizeAdd && (
                <div className="space-y-4 pt-3 border-t border-[#ECE7E3]/60">
                  <h4 className="font-semibold text-[#1A1A1A]">
                    ۲. مدیریت سایزبندی و موجودی انبار برای رنگ:{" "}
                    <strong className="text-[#D9A8A0]">
                      {
                        productForm.variants.find(
                          (v: ProductVariantForm) =>
                            v.color === activeColorForSizeAdd,
                        )?.colorName
                      }
                    </strong>
                  </h4>

                  {/* Stock list Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {productForm.variants
                      .find(
                        (v: ProductVariantForm) =>
                          v.color === activeColorForSizeAdd,
                      )
                      ?.sizes.map((s: ProductVariantSize) => (
                        <div
                          key={s.size}
                          className="bg-white p-3 border border-gray-100 sharp-corners shadow-sm space-y-2 relative"
                        >
                          <div className="flex justify-between items-center border-b border-gray-50 pb-1">
                            <span className="font-bold text-xs text-black">
                              سایز: {s.size}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                handleRemoveSizeFromColor(
                                  activeColorForSizeAdd,
                                  s.size,
                                )
                              }
                              className="text-red-500 hover:text-red-700"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>

                          {/* Stock inputs */}
                          <div className="grid grid-cols-2 gap-2 text-[10px]">
                            <div className="space-y-1">
                              <span className="text-gray-400">
                                موجودی انبار:
                              </span>
                              <input
                                type="number"
                                min={0}
                                step={1}
                                required
                                value={s.stock}
                                onChange={(e) =>
                                  handleUpdateStockQuantity(
                                    activeColorForSizeAdd,
                                    s.size,
                                    Number.isNaN(e.target.valueAsNumber)
                                      ? 0
                                      : e.target.valueAsNumber,
                                  )
                                }
                                className="w-full p-1.5 border sharp-corners font-mono"
                              />
                            </div>
                            <div className="space-y-1">
                              <span className="text-gray-400">
                                قیمت اختصاصی:
                              </span>
                              <span className="block p-1.5 bg-[#FAF8F6] border border-[#ECE7E3] text-gray-400 truncate">
                                {s.priceOverride
                                  ? `${formatToman(s.priceOverride)} تومان`
                                  : "قیمت پایه"}
                              </span>
                            </div>
                          </div>
                          <div className="text-[9px] text-gray-400 truncate font-mono">
                            کد رهگیری انبار: {s.sku}
                          </div>
                        </div>
                      ))}
                  </div>

                  {/* Add Size Form */}
                  <div className="bg-white p-3.5 border border-gray-100 sharp-corners flex flex-wrap gap-2.5 items-end max-w-xl">
                    <div className="space-y-1">
                      <span className="text-[10px] text-gray-400 block">
                        انتخاب سایز:
                      </span>
                      <input
                        type="text"
                        placeholder="مثال: 75B یا S"
                        value={newSizeInput.size}
                        onChange={(e) =>
                          setNewSizeInput({
                            ...newSizeInput,
                            size: e.target.value.toUpperCase(),
                          })
                        }
                        className="border w-24"
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] text-gray-400 block">
                        تعداد موجودی:
                      </span>
                      <input
                        type="number"
                        min={0}
                        step={1}
                        required
                        value={newSizeInput.stock}
                        onChange={(e) =>
                          setNewSizeInput({
                            ...newSizeInput,
                            stock: e.target.value,
                          })
                        }
                        className="border w-20 font-mono"
                      />
                    </div>
                    <div className="space-y-1 flex-grow">
                      <span className="text-[10px] text-gray-400 block">
                        کد انبار (SKU):
                      </span>
                      <input
                        type="text"
                        placeholder="مثال: BRA-PAM-ROSE-75B"
                        value={newSizeInput.sku}
                        onChange={(e) =>
                          setNewSizeInput({
                            ...newSizeInput,
                            sku: e.target.value,
                          })
                        }
                        className="border w-full font-mono"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleAddSizeToColor(activeColorForSizeAdd)
                      }
                      className="bg-[#1A1A1A] text-white px-5 py-2.5 sharp-corners hover:bg-[#D9A8A0]"
                    >
                      + افزودن سایز
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-3 border-t border-[#ECE7E3] pt-4">
              <h4 className="text-xs font-bold">تنظیمات SEO محصول</h4>
              <div className="grid gap-3 md:grid-cols-2">
                <label className="space-y-1">
                  <span className="text-[10px] font-semibold">عنوان متا</span>
                  <Input
                    maxLength={70}
                    value={productForm.metaTitle}
                    onChange={(event) =>
                      setProductForm({
                        ...productForm,
                        metaTitle: event.target.value,
                      })
                    }
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[10px] font-semibold">
                    Canonical URL
                  </span>
                  <Input
                    type="url"
                    dir="ltr"
                    value={productForm.canonicalUrl}
                    onChange={(event) =>
                      setProductForm({
                        ...productForm,
                        canonicalUrl: event.target.value,
                      })
                    }
                    className="text-left font-mono"
                  />
                </label>
              </div>
              <label className="block space-y-1">
                <span className="text-[10px] font-semibold">توضیح متا</span>
                <textarea
                  rows={2}
                  maxLength={170}
                  value={productForm.metaDescription}
                  onChange={(event) =>
                    setProductForm({
                      ...productForm,
                      metaDescription: event.target.value,
                    })
                  }
                  className="w-full border"
                />
              </label>
              <label className="flex items-center gap-2 text-[10px] font-semibold">
                <input
                  type="checkbox"
                  checked={productForm.indexStatus}
                  onChange={(event) =>
                    setProductForm({
                      ...productForm,
                      indexStatus: event.target.checked,
                    })
                  }
                  className="size-4 accent-[#D9A8A0]"
                />
                اجازه ایندکس شدن محصول
              </label>
            </div>

            <div className="flex gap-4 items-center border-t border-gray-50 pt-4">
              <label className="flex items-center gap-2 cursor-pointer font-semibold text-black">
                <input
                  type="checkbox"
                  checked={productForm.published}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      published: e.target.checked,
                    })
                  }
                  className="w-4 h-4 accent-[#D9A8A0]"
                />
                انتشار عمومی در سایت
              </label>
              <label className="flex items-center gap-2 cursor-pointer font-semibold text-black">
                <input
                  type="checkbox"
                  checked={productForm.featured}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      featured: e.target.checked,
                    })
                  }
                  className="w-4 h-4 accent-[#D9A8A0]"
                />
                نمایش ویژه در ویترین صفحه اصلی
              </label>
            </div>

            <div className="sticky bottom-0 -mx-5 flex flex-col gap-2 border-t border-[#ECE7E3] bg-white/95 px-5 pb-1 pt-4 backdrop-blur-sm sm:-mx-8 sm:flex-row sm:px-8">
              <button
                type="submit"
                disabled={loading}
                className="sharp-corners inline-flex min-h-11 items-center justify-center bg-[#1A1A1A] px-8 text-xs font-semibold text-white transition-colors hover:bg-[#D9A8A0] disabled:cursor-wait disabled:opacity-60"
              >
                {loading ? "در حال ثبت..." : "ذخیره نهایی شناسنامه محصول"}
              </button>
              <button
                type="button"
                onClick={() => setShowProductModal(false)}
                className="sharp-corners min-h-11 border border-gray-300 px-8 text-xs text-gray-500 transition-colors hover:bg-gray-50"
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
