"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Save, Trash2, Truck } from "lucide-react";
import { toast } from "sonner";
import type { ShippingMethodAdmin } from "@/lib/types";
import { useConfirm } from "@/components/ui/ConfirmDialog";
import { SHIPPING_CONFIG } from "@/lib/shippingConfig";
import AdminSectionHeader from "./shared/AdminSectionHeader";
import { Input } from "@/components/ui/input";
import AdminEmptyState from "./shared/AdminEmptyState";
import { AdminBlockSkeleton, AdminErrorState } from "./shared/AdminStates";
import { formatToman } from "@/lib/formatPrice";

/** Zone/method rows sit on white or #FAF8F6 blocks, so fields stay white. */
/* Box metrics/colours come from the field design system; only the
   admin-specific white fill is kept here. */
const FIELD = "bg-white";

export default function ShippingSettingsTab() {
  const confirm = useConfirm();
  const [methods, setMethods] = useState<ShippingMethodAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingKey, setSavingKey] = useState<string | null>(null);
  // Raw text of each zone's province field, keyed by zone id. Kept separately
  // from the parsed `provinces` array so a trailing separator is never eaten
  // while the operator types — the parsed array is rebuilt on every keystroke
  // and again on save, so the JSON payload always carries the provinces entered.
  const [provincesDraft, setProvincesDraft] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/shipping", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "دریافت تنظیمات ارسال ناموفق بود.");
      setMethods(data.methods);
      // Seed the draft from the server values so the input mirrors the DB.
      const nextDraft: Record<string, string> = {};
      for (const method of data.methods) {
        for (const zone of method.zones) {
          nextDraft[zone.id] = zone.provinces.join("،");
        }
      }
      setProvincesDraft(nextDraft);
    } catch (loadError) {
      const message = loadError instanceof Error ? loadError.message : "دریافت تنظیمات ارسال ناموفق بود.";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => void load(), 0);
    return () => clearTimeout(timer);
  }, [load]);

  /** POSTs one admin-shipping action and reloads the server state. */
  const postAction = async (action: string, data: unknown) => {
    const response = await fetch("/api/admin/shipping", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, data }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "ذخیره ناموفق بود.");
    return result as Record<string, unknown>;
  };

  /**
   * Persists a shipping method and returns the authoritative DB row.
   *
   * A freshly-added method carries a transient client id ("new-method-…").
   * The server returns the real database id, which we write back into local
   * state so any zone saved under that method references the actual row
   * instead of a non-existent one (which previously caused a foreign-key error
   * and silently dropped the settings).
   */
  const persistMethod = async (method: ShippingMethodAdmin): Promise<ShippingMethodAdmin> => {
    const isNewMethod = method.id.startsWith("new-");
    const result = await postAction("saveMethod", {
      id: isNewMethod ? undefined : method.id,
      code: method.code,
      name: method.name,
      isEnabled: method.isEnabled,
      estimatedMinDays: method.estimatedMinDays,
      estimatedMaxDays: method.estimatedMaxDays,
    });
    const persisted = result.method as ShippingMethodAdmin | undefined;
    if (!persisted) throw new Error("پاسخ سرور نامعتبر است.");
    setMethods((current) =>
      current.map((item) => (item.id === method.id ? { ...persisted, zones: item.zones } : item)),
    );
    return persisted;
  };

  const saveMethod = async (method: ShippingMethodAdmin) => {
    setSavingKey(method.id);
    try {
      await persistMethod(method);
      toast.success("روش ارسال ذخیره شد.");
      await load();
    } catch (saveError) {
      toast.error(saveError instanceof Error ? saveError.message : "ذخیره ناموفق بود.");
    } finally {
      setSavingKey(null);
    }
  };

  const saveZone = async (method: ShippingMethodAdmin, zone: ShippingMethodAdmin["zones"][number]) => {
    setSavingKey(zone.id);
    try {
      // If the parent method hasn't been saved yet, persist it first so the
      // zone can reference a real database row.
      let methodId = method.id;
      if (methodId.startsWith("new-")) {
        const persisted = await persistMethod(method);
        methodId = persisted.id;
      }
      const isNewZone = zone.id.startsWith("new-");
      await postAction("saveZone", { ...zone, id: isNewZone ? undefined : zone.id, methodId });
      toast.success("منطقه ارسال ذخیره شد.");
      await load();
    } catch (saveError) {
      toast.error(saveError instanceof Error ? saveError.message : "ذخیره ناموفق بود.");
    } finally {
      setSavingKey(null);
    }
  };

  const deleteMethod = async (method: ShippingMethodAdmin) => {
    setSavingKey(method.id);
    try {
      await postAction("deleteMethod", method.id);
      toast.success("روش ارسال حذف شد.");
      await load();
    } catch (saveError) {
      toast.error(saveError instanceof Error ? saveError.message : "حذف ناموفق بود.");
    } finally {
      setSavingKey(null);
    }
  };

  const deleteZone = async (method: ShippingMethodAdmin, zone: ShippingMethodAdmin["zones"][number]) => {
    setSavingKey(zone.id);
    try {
      await postAction("deleteZone", zone.id);
      toast.success("منطقه ارسال حذف شد.");
      await load();
    } catch (saveError) {
      toast.error(saveError instanceof Error ? saveError.message : "حذف ناموفق بود.");
    } finally {
      setSavingKey(null);
    }
  };

  /** Destructive shipping changes now ask first, matching the rest of the panel. */
  const confirmAndDelete = (title: string, description: string, run: () => Promise<void>) =>
    confirm({
      title,
      description,
      confirmText: "حذف",
      cancelText: "انصراف",
      variant: "danger",
      onConfirm: run,
    });

  const updateMethod = (methodId: string, changes: Partial<ShippingMethodAdmin>) =>
    setMethods((current) => current.map((method) => (method.id === methodId ? { ...method, ...changes } : method)));

  const updateZone = (
    methodId: string,
    zoneId: string,
    changes: Partial<ShippingMethodAdmin["zones"][number]>,
  ) =>
    setMethods((current) =>
      current.map((method) =>
        method.id === methodId
          ? { ...method, zones: method.zones.map((zone) => (zone.id === zoneId ? { ...zone, ...changes } : zone)) }
          : method,
      ),
    );

  const addMethodButton = (
    <button
      type="button"
      onClick={() =>
        setMethods((current) => [
          ...current,
          {
            id: `new-method-${Date.now()}`,
            code: `Method${Date.now()}`,
            name: "روش ارسال جدید",
            isEnabled: true,
            estimatedMinDays: 1,
            estimatedMaxDays: 3,
            zones: [],
          },
        ])
      }
      className="inline-flex min-h-11 items-center gap-1 border border-dashed border-[#D9A8A0] px-4 text-[11px] font-semibold text-[#B97970] transition-colors hover:bg-[#FAF8F6]"
    >
      <Plus size={13} aria-hidden="true" />
      افزودن روش ارسال
    </button>
  );

  return (
    <div className="space-y-5">
      <AdminSectionHeader
        title="تنظیمات ارسال و مناطق"
        description={`قیمت، استان‌ها و زمان تحویل — ارسال رایگان برای همه مناطق از ${formatToman(SHIPPING_CONFIG.freeShippingThreshold)} تومان به بالا`}
        action={!loading && !error ? addMethodButton : undefined}
      />

      {loading ? (
        <AdminBlockSkeleton label="در حال بارگذاری تنظیمات ارسال" />
      ) : error ? (
        <AdminErrorState message={error} onRetry={() => void load()} />
      ) : methods.length === 0 ? (
        <AdminEmptyState
          title="روش ارسالی تعریف نشده است"
          description="حداقل یک روش ارسال فعال لازم است تا مشتریان بتوانند تسویه حساب کنند."
          icon={<Truck size={18} />}
          action={addMethodButton}
        />
      ) : (
        methods.map((method) => {
          const isNewMethod = method.id.startsWith("new-");
          return (
            <section key={method.id} className="border border-[#ECE7E3] p-4" aria-label={`روش ارسال ${method.name}`}>
              <div className="grid items-end gap-3 md:grid-cols-5">
                <label className="space-y-1 text-[11px]">
                  <span className="font-semibold">نام روش</span>
                  <Input value={method.name} onChange={(e) => updateMethod(method.id, { name: e.target.value })} className={FIELD} />
                </label>
                <label className="space-y-1 text-[11px]">
                  <span className="font-semibold">حداقل روز</span>
                  <Input
                    type="number"
                    min={0}
                    value={method.estimatedMinDays}
                    onChange={(e) => updateMethod(method.id, { estimatedMinDays: Number(e.target.value) })}
                    className={`${FIELD} font-mono`}
                  />
                </label>
                <label className="space-y-1 text-[11px]">
                  <span className="font-semibold">حداکثر روز</span>
                  <Input
                    type="number"
                    min={0}
                    value={method.estimatedMaxDays}
                    onChange={(e) => updateMethod(method.id, { estimatedMaxDays: Number(e.target.value) })}
                    className={`${FIELD} font-mono`}
                  />
                </label>
                <label className="flex min-h-10 items-center gap-2 text-[11px]">
                  <input
                    type="checkbox"
                    checked={method.isEnabled}
                    onChange={(e) => updateMethod(method.id, { isEnabled: e.target.checked })}
                    className="size-4 accent-[#D9A8A0]"
                  />
                  روش فعال باشد
                </label>
                <div className="flex gap-1">
                  <button
                    type="button"
                    disabled={savingKey === method.id}
                    onClick={() => void saveMethod(method)}
                    className="inline-flex min-h-11 flex-1 items-center justify-center gap-1 bg-[#1A1A1A] px-3 text-[11px] text-white transition-colors hover:bg-[#D9A8A0] disabled:cursor-wait disabled:opacity-60"
                  >
                    <Save size={12} aria-hidden="true" />
                    {savingKey === method.id ? "..." : "ذخیره"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (isNewMethod) {
                        setMethods((current) => current.filter((item) => item.id !== method.id));
                        return;
                      }
                      void confirmAndDelete(
                        "حذف روش ارسال",
                        `روش «${method.name}» و مناطق آن حذف می‌شود. ادامه می‌دهید؟`,
                        () => deleteMethod(method),
                      );
                    }}
                    className="inline-flex size-11 items-center justify-center border border-red-200 text-red-600 transition-colors hover:bg-red-50"
                    aria-label={`حذف روش ارسال ${method.name}`}
                  >
                    <Trash2 size={13} aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                {method.zones.length === 0 && (
                  <p className="border border-dashed border-[#E5DFDB] bg-[#FAF8F6]/70 p-3 text-[10px] text-gray-500">
                    برای این روش هنوز منطقه‌ای تعریف نشده است.
                  </p>
                )}
                {method.zones.map((zone) => {
                  const isNewZone = zone.id.startsWith("new-");
                  return (
                    <div key={zone.id} className="grid gap-2 bg-[#FAF8F6] p-3 md:grid-cols-7">
                      <label className="space-y-1 text-[10px]">
                        <span className="font-semibold">نام</span>
                        <Input value={zone.name} onChange={(e) => updateZone(method.id, zone.id, { name: e.target.value })} className={FIELD} />
                      </label>
                      <label className="space-y-1 text-[10px] md:col-span-2">
                        <span className="font-semibold">استان‌ها (با کاما)</span>
                        <Input
                          value={provincesDraft[zone.id] ?? zone.provinces.join("،")}
                          onChange={(e) => {
                            const raw = e.target.value;
                            // Keep the raw text in the draft so the field never
                            // collapses while typing; rebuild the parsed array
                            // (used by the save payload) on every keystroke.
                            setProvincesDraft((draft) => ({ ...draft, [zone.id]: raw }));
                            updateZone(method.id, zone.id, {
                              provinces: raw
                                .split(/[,،]/)
                                .map((item) => item.trim())
                                .filter(Boolean),
                            });
                          }}
                          className={FIELD}
                        />
                      </label>
                      <label className="space-y-1 text-[10px]">
                        <span className="font-semibold">قیمت (تومان)</span>
                        {/* Admins can set any custom price; it is persisted to
                            the zone and used by checkout/order creation. */}
                        <Input
                          type="number"
                          min={0}
                          value={zone.price}
                          onChange={(e) => updateZone(method.id, zone.id, { price: Number(e.target.value) })}
                          className={`${FIELD} font-mono`}
                        />
                      </label>
                      <div className="space-y-1 text-[10px]">
                        <span className="font-semibold">آستانه ارسال رایگان</span>
                        <p className="flex h-10 items-center border border-dashed border-[#ECE7E3] bg-[#FAF8F6] px-2 font-mono text-[#B97970]">
                          {formatToman(SHIPPING_CONFIG.freeShippingThreshold)}
                        </p>
                      </div>
                      <div className="flex flex-col justify-center gap-1 text-[10px]">
                        <label className="flex min-h-8 items-center gap-2">
                          <input
                            type="checkbox"
                            checked={zone.isEnabled}
                            onChange={(e) => updateZone(method.id, zone.id, { isEnabled: e.target.checked })}
                            className="size-4 accent-[#D9A8A0]"
                          />
                          منطقه فعال
                        </label>
                      </div>
                      <div className="flex gap-1 self-end">
                        <button
                          type="button"
                          disabled={savingKey === zone.id}
                          onClick={() => void saveZone(method, zone)}
                          className="min-h-11 flex-1 border border-[#1A1A1A] px-3 text-[10px] font-semibold transition-colors hover:bg-[#1A1A1A] hover:text-white disabled:cursor-wait disabled:opacity-60"
                        >
                          {savingKey === zone.id ? "..." : "ذخیره"}
                        </button>
                        {!isNewZone && (
                          <button
                            type="button"
                            onClick={() =>
                              void confirmAndDelete(
                                "حذف منطقه ارسال",
                                `منطقه «${zone.name}» حذف می‌شود. ادامه می‌دهید؟`,
                                () => deleteZone(method, zone),
                              )
                            }
                            className="inline-flex size-11 items-center justify-center border border-red-200 text-red-600 transition-colors hover:bg-red-50"
                            aria-label={`حذف منطقه ${zone.name}`}
                          >
                            <Trash2 size={12} aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    const newZoneId = `new-${Date.now()}`;
                    setMethods((current) =>
                      current.map((item) =>
                        item.id === method.id
                          ? {
                              ...item,
                              zones: [
                                ...item.zones,
                                {
                                  id: newZoneId,
                                  name: "منطقه جدید",
                                  provinces: [],
                                  price: 0,
                                  freeShippingThreshold: SHIPPING_CONFIG.freeShippingThreshold,
                                  freeShippingEnabled: true,
                                  isEnabled: true,
                                  priority: 10,
                                },
                              ],
                            }
                          : item,
                      ),
                    );
                    setProvincesDraft((draft) => ({ ...draft, [newZoneId]: "" }));
                  }}
                  className="inline-flex min-h-11 items-center gap-1 border border-dashed border-[#ECE7E3] px-3 text-[10px] transition-colors hover:border-[#D9A8A0] hover:text-[#B97970]"
                >
                  <Plus size={11} aria-hidden="true" />
                  افزودن منطقه جدید
                </button>
              </div>
            </section>
          );
        })
      )}
    </div>
  );
}
