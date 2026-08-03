"use client";

import { useCallback, useEffect, useState } from "react";
import { Copy, Edit, Eye, Plus, Power } from "lucide-react";
import { toast } from "sonner";
import type { PromotionAdminItem } from "@/lib/types";
import { PROMOTION_CAMPAIGN_TYPES, PROMOTION_SCOPES } from "@/lib/promotionValidation";
import AdminEmptyState from "./shared/AdminEmptyState";
import AdminSectionHeader from "./shared/AdminSectionHeader";
import AdminModal from "./shared/AdminModal";
import { AdminBlockSkeleton, AdminErrorState } from "./shared/AdminStates";
import { formatToman, formatCount } from "@/lib/formatPrice";

interface PromotionForm {
  name: string; description: string; campaignType: string; discountType: string; value: string;
  scope: string; startsAt: string; endsAt: string; isActive: boolean; priority: string;
  featuredBadge: boolean; badgeText: string; badgeColor: string; bannerColor: string;
  stackingEnabled: boolean; categoryIds: string[]; productIds: string[];
}

const dateInput = (date: Date) => new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
const emptyForm = (): PromotionForm => ({
  name: "", description: "", campaignType: "Percentage", discountType: "Percent", value: "10",
  scope: "Global", startsAt: dateInput(new Date()), endsAt: dateInput(new Date(Date.now() + 7 * 86400000)),
  isActive: true, priority: "0", featuredBadge: false, badgeText: "Special Offer",
  badgeColor: "#B76E79", bannerColor: "#1A1A1A", stackingEnabled: false,
  categoryIds: [], productIds: [],
});

export default function PromotionsTab() {
  const [promotions, setPromotions] = useState<PromotionAdminItem[]>([]);
  const [categories, setCategories] = useState<Array<{ id: string; name: string }>>([]);
  const [products, setProducts] = useState<Array<{ id: string; title: string }>>([]);
  const [form, setForm] = useState<PromotionForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [modal, setModal] = useState(false);
  const [preview, setPreview] = useState<{ count: number; products: Array<{ id: string; title: string; pricing: { originalPrice: number; finalPrice: number; discountAmount: number } }> } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/promotions", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setPromotions(data.promotions); setCategories(data.categories); setProducts(data.products);
    } catch (loadError) {
      const message = loadError instanceof Error ? loadError.message : "دریافت پروموشن‌ها ناموفق بود.";
      setError(message);
      toast.error(message);
    } finally { setLoading(false); }
  }, []);
  useEffect(() => { const timer = setTimeout(() => void load(), 0); return () => clearTimeout(timer); }, [load]);

  const payload = () => ({ ...form, value: Number(form.value), priority: Number(form.priority), startsAt: new Date(form.startsAt), endsAt: new Date(form.endsAt) });
  const action = async (actionName: string, extra: Record<string, unknown> = {}) => {
    const response = await fetch("/api/admin/promotions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: actionName, ...extra }) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "عملیات ناموفق بود.");
    return data;
  };
  const openEdit = (promotion: PromotionAdminItem) => {
    setEditingId(promotion.id); setPreview(null);
    setForm({ ...promotion, value: String(promotion.value), priority: String(promotion.priority), startsAt: dateInput(new Date(promotion.startsAt)), endsAt: dateInput(new Date(promotion.endsAt)) });
    setModal(true);
  };
  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      await action(editingId ? "update" : "create", { id: editingId, promotion: payload() });
      toast.success("پروموشن ذخیره شد.");
      setModal(false);
      await load();
    } catch (saveError) {
      toast.error(saveError instanceof Error ? saveError.message : "ذخیره ناموفق بود.");
    } finally {
      setSaving(false);
    }
  };

  /**
   * Row actions previously called `action(...)` without a catch, so any server
   * rejection surfaced as an unhandled promise and the operator saw nothing.
   * They now report failures and show a per-card busy state.
   */
  const runRowAction = async (name: "duplicate" | "toggle", id: string, successMessage: string) => {
    setBusyId(id);
    try {
      await action(name, { id });
      toast.success(successMessage);
      await load();
    } catch (rowError) {
      toast.error(rowError instanceof Error ? rowError.message : "عملیات ناموفق بود.");
    } finally {
      setBusyId(null);
    }
  };
  const toggleTarget = (field: "categoryIds" | "productIds", id: string) => setForm((current) => ({ ...current, [field]: current[field].includes(id) ? current[field].filter((item) => item !== id) : [...current[field], id] }));

  return (
    <div className="space-y-5">
      <AdminSectionHeader
        title="پروموشن‌ها و کمپین‌های فروش"
        description="اولویت محصول، سپس دسته و سپس کل فروشگاه"
        action={
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setForm(emptyForm());
              setPreview(null);
              setModal(true);
            }}
            className="flex min-h-11 items-center gap-1 bg-[#1A1A1A] px-4 text-[11px] font-semibold text-white transition-colors hover:bg-[#D9A8A0]"
          >
            <Plus size={13} aria-hidden="true" />
            پروموشن جدید
          </button>
        }
      />

      {loading ? (
        <AdminBlockSkeleton label="در حال بارگذاری پروموشن‌ها" />
      ) : error ? (
        <AdminErrorState message={error} onRetry={() => void load()} />
      ) : promotions.length === 0 ? (
        <AdminEmptyState
          title="پروموشنی ثبت نشده است"
          description="با ساخت اولین کمپین، تخفیف روی محصولات، دسته یا کل فروشگاه اعمال می‌شود."
        />
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {promotions.map((promotion) => {
            const busy = busyId === promotion.id;
            return (
              <li
                key={promotion.id}
                className={`border border-[#ECE7E3] bg-white p-4 transition-colors hover:border-[#E3D8D4] ${busy ? "opacity-60" : ""}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span
                      style={{ backgroundColor: promotion.badgeColor }}
                      className="inline-flex px-2 py-1 text-[9px] font-semibold text-white"
                    >
                      {promotion.badgeText}
                    </span>
                    <h3 className="mt-2 text-xs font-bold">{promotion.name}</h3>
                    <p className="mt-1 text-[10px] text-gray-500">
                      {promotion.scope} · اولویت {formatCount(promotion.priority)} ·{" "}
                      {formatCount(promotion.affectedProductsCount)} محصول
                    </p>
                  </div>
                  <span
                    className={`shrink-0 px-2 py-1 text-[9px] font-semibold ${
                      promotion.isActive ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {promotion.isActive ? "فعال" : "غیرفعال"}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-1 border-t border-[#ECE7E3] pt-3">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => openEdit(promotion)}
                    className="inline-flex min-h-9 items-center gap-1 border border-transparent px-2 text-[10px] text-[#B97970] transition-colors hover:border-[#ECE7E3] hover:bg-[#FAF8F6] disabled:opacity-50"
                  >
                    <Edit size={11} aria-hidden="true" />
                    ویرایش
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void runRowAction("duplicate", promotion.id, "پروموشن تکثیر شد.")}
                    className="inline-flex min-h-9 items-center gap-1 border border-transparent px-2 text-[10px] transition-colors hover:border-[#ECE7E3] hover:bg-[#FAF8F6] disabled:opacity-50"
                  >
                    <Copy size={11} aria-hidden="true" />
                    تکثیر
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      void runRowAction(
                        "toggle",
                        promotion.id,
                        promotion.isActive ? "پروموشن غیرفعال شد." : "پروموشن فعال شد.",
                      )
                    }
                    className="inline-flex min-h-9 items-center gap-1 border border-transparent px-2 text-[10px] transition-colors hover:border-[#ECE7E3] hover:bg-[#FAF8F6] disabled:opacity-50"
                  >
                    <Power size={11} aria-hidden="true" />
                    {promotion.isActive ? "غیرفعال" : "فعال"}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {modal && (
        <AdminModal
          size="lg"
          onClose={() => setModal(false)}
          title={editingId ? "ویرایش پروموشن" : "پروموشن جدید"}
          description="پیش از ذخیره می‌توانید محصولات تحت تاثیر را پیش‌نمایش بگیرید"
        >
          <form onSubmit={save} className="space-y-4 text-[11px]">
            <div className="grid gap-3 md:grid-cols-2">
              <label className="space-y-1">
                <span className="font-semibold">نام</span>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full border" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">نوع کمپین</span>
                <select value={form.campaignType} onChange={(e) => setForm({ ...form, campaignType: e.target.value })} className="w-full border">
                  {PROMOTION_CAMPAIGN_TYPES.map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-semibold">نوع تخفیف</span>
                <select value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value })} className="w-full border">
                  <option value="Percent">درصدی</option>
                  <option value="Fixed">مبلغ ثابت</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-semibold">مقدار</span>
                <input type="number" min={1} required value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} className="w-full border font-mono" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">شروع</span>
                <input type="datetime-local" required value={form.startsAt} onChange={(e) => setForm({ ...form, startsAt: e.target.value })} className="w-full border" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">پایان</span>
                <input type="datetime-local" required value={form.endsAt} onChange={(e) => setForm({ ...form, endsAt: e.target.value })} className="w-full border" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">دامنه</span>
                <select value={form.scope} onChange={(e) => setForm({ ...form, scope: e.target.value, categoryIds: [], productIds: [] })} className="w-full border">
                  {PROMOTION_SCOPES.map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-semibold">اولویت</span>
                <input type="number" min={0} value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className="w-full border font-mono" />
              </label>
            </div>

            <label className="block space-y-1">
              <span className="font-semibold">توضیحات</span>
              <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full border" />
            </label>

            {form.scope === "Category" && (
              <fieldset className="max-h-40 overflow-y-auto border border-[#ECE7E3] p-2">
                <legend className="px-1 font-semibold">دسته‌های هدف</legend>
                {categories.map((item) => (
                  <label key={item.id} className="flex min-h-9 items-center gap-2">
                    <input type="checkbox" checked={form.categoryIds.includes(item.id)} onChange={() => toggleTarget("categoryIds", item.id)} className="size-4 accent-[#D9A8A0]" />
                    {item.name}
                  </label>
                ))}
              </fieldset>
            )}
            {form.scope === "Product" && (
              <fieldset className="max-h-48 overflow-y-auto border border-[#ECE7E3] p-2">
                <legend className="px-1 font-semibold">محصولات هدف</legend>
                {products.map((item) => (
                  <label key={item.id} className="flex min-h-9 items-center gap-2">
                    <input type="checkbox" checked={form.productIds.includes(item.id)} onChange={() => toggleTarget("productIds", item.id)} className="size-4 accent-[#D9A8A0]" />
                    {item.title}
                  </label>
                ))}
              </fieldset>
            )}

            <div className="grid gap-3 md:grid-cols-3">
              <label className="space-y-1">
                <span className="font-semibold">متن نشان</span>
                <input value={form.badgeText} onChange={(e) => setForm({ ...form, badgeText: e.target.value })} className="w-full border" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">رنگ نشان</span>
                <input type="color" value={form.badgeColor} onChange={(e) => setForm({ ...form, badgeColor: e.target.value })} className="h-10 w-full border border-[#ECE7E3]" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">رنگ بنر</span>
                <input type="color" value={form.bannerColor} onChange={(e) => setForm({ ...form, bannerColor: e.target.value })} className="h-10 w-full border border-[#ECE7E3]" />
              </label>
            </div>

            <div className="flex flex-wrap gap-4">
              <label className="flex min-h-9 items-center gap-2"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="size-4 accent-[#D9A8A0]" /> فعال</label>
              <label className="flex min-h-9 items-center gap-2"><input type="checkbox" checked={form.featuredBadge} onChange={(e) => setForm({ ...form, featuredBadge: e.target.checked })} className="size-4 accent-[#D9A8A0]" /> نشان ویژه</label>
              <label className="flex min-h-9 items-center gap-2"><input type="checkbox" checked={form.stackingEnabled} onChange={(e) => setForm({ ...form, stackingEnabled: e.target.checked })} className="size-4 accent-[#D9A8A0]" /> امکان تجمیع</label>
            </div>

            <div className="flex flex-wrap gap-2 border-t border-[#ECE7E3] pt-4">
              <button type="submit" disabled={saving} className="min-h-11 bg-[#1A1A1A] px-5 font-semibold text-white transition-colors hover:bg-[#D9A8A0] disabled:cursor-wait disabled:opacity-60">
                {saving ? "در حال ذخیره..." : "ذخیره"}
              </button>
              <button
                type="button"
                onClick={async () => {
                  try {
                    const data = await action("preview", { promotion: payload() });
                    setPreview(data.preview);
                  } catch (previewError) {
                    toast.error(previewError instanceof Error ? previewError.message : "پیش‌نمایش ناموفق بود.");
                  }
                }}
                className="inline-flex min-h-11 items-center gap-1 border border-[#ECE7E3] px-4 transition-colors hover:border-[#D9A8A0] hover:text-[#B97970]"
              >
                <Eye size={12} aria-hidden="true" />
                پیش‌نمایش
              </button>
            </div>
          </form>

          {preview && (
            <div className="mt-4 border border-[#ECE7E3] bg-[#FAF8F6] p-3 text-[11px]" aria-live="polite">
              <strong>{formatCount(preview.count)} محصول تحت تاثیر</strong>
              <div className="mt-2 max-h-40 divide-y divide-[#ECE7E3] overflow-y-auto">
                {preview.products.map((item) => (
                  <div key={item.id} className="flex justify-between gap-2 py-1.5">
                    <span className="truncate">{item.title}</span>
                    <span className="shrink-0 font-mono">
                      <del className="text-gray-400">{formatToman(item.pricing.originalPrice)}</del> ←{" "}
                      <strong className="text-[#B97970]">{formatToman(item.pricing.finalPrice)}</strong>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </AdminModal>
      )}
    </div>
  );
}
