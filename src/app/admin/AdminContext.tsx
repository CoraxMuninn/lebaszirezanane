"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ROLE_LABELS } from "@/lib/rbac";
import { useConfirm } from "@/components/ui/ConfirmDialog";
import { parseProductVariants } from "@/lib/inventory";
import { resolveProductColor, toStoredProductColor } from "@/lib/productColors";
import type {
  ProductPayload,
  CategoryPayload,
  ArticlePayload,
  ReviewPayload,
  DiscountCodePayload,
  ProductForm,
  ProductVariantForm,
  ProductVariantSize,
  ColorInput,
  SizeInput,
  CategoryForm,
  ArticleForm,
  DiscountForm,
  DashboardMetrics,
} from "@/lib/types";

export interface AdminContextValue {
  // ----- UI / collection state -----
  activeTab: string;
  setActiveTab: (tab: string) => void;
  products: ProductPayload[];
  categories: CategoryPayload[];
  articles: ArticlePayload[];
  reviews: ReviewPayload[];
  discountCodes: DiscountCodePayload[];
  loading: boolean;
  dashboardMetrics: DashboardMetrics;
  dashboardRefreshing: boolean;
  refreshDashboard: () => Promise<void>;

  // ----- Modal state -----
  showProductModal: boolean;
  setShowProductModal: (v: boolean) => void;
  editingProduct: ProductPayload | null;
  setEditingProduct: (v: ProductPayload | null) => void;
  showCategoryModal: boolean;
  setShowCategoryModal: (v: boolean) => void;
  editingCategory: CategoryPayload | null;
  setEditingCategory: (v: CategoryPayload | null) => void;
  showArticleModal: boolean;
  setShowArticleModal: (v: boolean) => void;
  editingArticle: ArticlePayload | null;
  setEditingArticle: (v: ArticlePayload | null) => void;
  showDiscountModal: boolean;
  setShowDiscountModal: (v: boolean) => void;
  editingDiscount: DiscountCodePayload | null;

  // ----- Form state -----
  productForm: ProductForm;
  setProductForm: (v: ProductForm | ((prev: ProductForm) => ProductForm)) => void;
  newColorInput: ColorInput;
  setNewColorInput: (v: ColorInput) => void;
  newSizeInput: SizeInput;
  setNewSizeInput: (v: SizeInput) => void;
  activeColorForSizeAdd: string;
  setActiveColorForSizeAdd: (v: string) => void;
  categoryForm: CategoryForm;
  setCategoryForm: (v: CategoryForm) => void;
  articleForm: ArticleForm;
  setArticleForm: (v: ArticleForm | ((previous: ArticleForm) => ArticleForm)) => void;
  discountForm: DiscountForm;
  setDiscountForm: (v: DiscountForm) => void;
  activeReviewReply: { id: string; text: string } | null;
  setActiveReviewReply: (v: { id: string; text: string } | null) => void;

  // ----- Derived -----
  currentUserId: string;
  currentRole: string;

  // ----- Handlers -----
  handleOpenAddProduct: () => void;
  handleOpenEditProduct: (prod: ProductPayload) => void;
  handleSaveProduct: (e: React.FormEvent) => Promise<void>;
  handleDeleteProduct: (id: string) => Promise<void>;
  handleAddImageUrl: (colorKey: string, url: string) => void;
  handleRemoveImageUrl: (colorKey: string, indexToRemove: number) => void;
  handleMoveImage: (colorKey: string, index: number, direction: "left" | "right") => void;
  handleAddColorVariant: () => void;
  handleRemoveColorVariant: (colorKey: string) => void;
  handleAddSizeToColor: (colorKey: string) => void;
  handleRemoveSizeFromColor: (colorKey: string, sizeKey: string) => void;
  handleUpdateStockQuantity: (colorKey: string, sizeKey: string, newStock: number) => void;
  handleOpenAddCategory: () => void;
  /** Opens the category form to add a NEW subcategory under `parent`. */
  handleOpenAddSubcategory: (parent: CategoryPayload) => void;
  handleSaveCategory: (e: React.FormEvent) => Promise<void>;
  handleDeleteCategory: (id: string) => Promise<void>;
  handleOpenAddArticle: () => void;
  handleOpenEditArticle: (art: ArticlePayload) => void;
  handleSaveArticle: (e: React.FormEvent) => Promise<void>;
  handleDeleteArticle: (id: string) => Promise<void>;
  handleUpdateReviewStatus: (id: string, moderationStatus: string, reply: string) => Promise<void>;
  handleDeleteReview: (id: string) => Promise<void>;
  handleOpenAddDiscount: () => void;
  handleOpenEditDiscount: (discount: DiscountCodePayload) => void;
  handleSaveDiscount: (e: React.FormEvent) => Promise<void>;
  handleDeleteDiscount: (id: string) => Promise<void>;
  handleUpdateUserRole: (id: string, role: string) => Promise<void>;
}

const AdminContext = createContext<AdminContextValue | null>(null);

export function useAdmin(): AdminContextValue {
  const ctx = useContext(AdminContext);
  if (!ctx) {
    throw new Error("useAdmin must be used within an <AdminProvider>");
  }
  return ctx;
}

export function AdminProvider({
  children,
  initialProducts,
  initialCategories,
  initialArticles,
  initialReviews,
  initialDiscountCodes,
  initialDashboardMetrics,
  currentUserId,
  currentRole,
}: {
  children: React.ReactNode;
  initialProducts: ProductPayload[];
  initialCategories: CategoryPayload[];
  initialArticles: ArticlePayload[];
  initialReviews: ReviewPayload[];
  initialDiscountCodes: DiscountCodePayload[];
  initialDashboardMetrics: DashboardMetrics;
  currentUserId: string;
  currentRole: string;
}) {
  const router = useRouter();
  const confirm = useConfirm();

  // Active view tab state
  const [activeTab, setActiveTab] = useState("overview");

  // Live collections from state (updated on actions)
  const [products, setProducts] = useState(initialProducts);
  const [categories, setCategories] = useState(initialCategories);
  const [articles, setArticles] = useState(initialArticles);
  const [reviews, setReviews] = useState(initialReviews);
  const [discountCodes, setDiscountCodes] = useState(initialDiscountCodes);
  const [dashboardMetrics, setDashboardMetrics] = useState(initialDashboardMetrics);

  // General loading state
  const [loading, setLoading] = useState(false);
  const [dashboardRefreshing, setDashboardRefreshing] = useState(false);

  // Form Modals / Expandable states
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductPayload | null>(null);

  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryPayload | null>(null);

  const [showArticleModal, setShowArticleModal] = useState(false);
  const [editingArticle, setEditingArticle] = useState<ArticlePayload | null>(null);

  const [showDiscountModal, setShowDiscountModal] = useState(false);
  const [editingDiscount, setEditingDiscount] = useState<DiscountCodePayload | null>(null);

  // 1. Upgraded Product Form State with visual variant modeling and multiple image management!
  const [productForm, setProductForm] = useState<ProductForm>({
    title: "",
    slug: "",
    description: "",
    categoryId: "",
    basePrice: "",
    metaTitle: "",
    metaDescription: "",
    canonicalUrl: "",
    indexStatus: true,
    published: true,
    featured: false,
    variants: [],
    faq: [],
  });

  // State helper for adding new color/size items inside the visual variant editor
  const [newColorInput, setNewColorInput] = useState<ColorInput>({ color: "black", colorName: "مشکی کلاسیک" });
  const [newSizeInput, setNewSizeInput] = useState<SizeInput>({ size: "75B", stock: "0", sku: "", priceOverride: "" });
  const [activeColorForSizeAdd, setActiveColorForSizeAdd] = useState<string>("");

  const [categoryForm, setCategoryForm] = useState<CategoryForm>({
    name: "",
    slug: "",
    parentId: "",
    sortOrder: "0",
  });

  const [articleForm, setArticleForm] = useState<ArticleForm>({
    title: "",
    slug: "",
    excerpt: "",
    content: "",
    featuredImage: "",
    categoryId: "",
    metaTitle: "",
    metaDescription: "",
    canonicalUrl: "",
    indexStatus: true,
    publishStatus: "Draft",
  });

  const [discountForm, setDiscountForm] = useState<DiscountForm>(() => {
    const today = new Date();
    const future = new Date(today.getTime() + 15 * 24 * 60 * 60 * 1000);
    return {
      code: "",
      type: "Percent",
      value: "",
      minimumPurchaseAmount: "0",
      startsAt: today.toISOString().split("T")[0],
      expiresAt: future.toISOString().split("T")[0],
      usageLimit: "100",
      isActive: true,
    };
  });

  const [activeReviewReply, setActiveReviewReply] = useState<{ id: string; text: string } | null>(null);

  const showNotification = (msg: string, isErr = false) => {
    if (isErr) toast.error(msg);
    else toast.success(msg);
  };

  const refreshDashboard = useCallback(async () => {
    setDashboardRefreshing(true);
    try {
      const response = await fetch("/api/admin/dashboard", {
        cache: "no-store",
        headers: { Accept: "application/json" },
      });
      if (!response.ok) return;
      const metrics = (await response.json()) as DashboardMetrics;
      setDashboardMetrics(metrics);
    } catch {
      // Keep the last valid snapshot; the next interval/visibility refresh retries.
    } finally {
      setDashboardRefreshing(false);
    }
  }, []);

  // Safe API actions calling
  const executeAdminAction = async (action: string, payload: unknown) => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, payload }),
      });

      const data = (await res.json()) as Record<string, unknown>;

      if (res.ok) {
        showNotification("عملیات با موفقیت انجام شد.");
        router.refresh();
        return { success: true, data };
      } else {
        showNotification(String(data.error || "خطایی در انجام عملیات پیش آمد."), true);
        return { success: false };
      }
    } catch {
      showNotification("بروز خطای غیر منتظره در اتصال به سرور.", true);
      return { success: false };
    } finally {
      setLoading(false);
    }
  };

  // 1. PRODUCT CRUD helpers
  const handleOpenAddProduct = () => {
    setEditingProduct(null);
    const initialColor = resolveProductColor("rose");
    if (!initialColor) {
      toast.error("رنگ پیش‌فرض محصول قابل شناسایی نیست.");
      return;
    }
    const initialVariants = [
      {
        ...toStoredProductColor(initialColor),
        colorName: "صورتی ملایم",
        images: ["/images/bra-luxury.jpg"],
        sizes: [{ size: "75B", stock: 0, sku: `SKU-${Date.now()}-1`, priceOverride: null }],
      },
    ];
    setProductForm({
      title: "",
      slug: "",
      description: "",
      categoryId: categories[0]?.id || "",
      basePrice: "250000",
      metaTitle: "",
      metaDescription: "",
      canonicalUrl: "",
      indexStatus: true,
      published: true,
      featured: false,
      variants: initialVariants,
      faq: [{ question: "جنس این مدل چیست؟", answer: "گیپور لطیف ضدحساسیت" }],
    });
    setActiveColorForSizeAdd("rose");
    setShowProductModal(true);
  };

  const handleOpenEditProduct = (prod: ProductPayload) => {
    setEditingProduct(prod);
    const parsedVariants = parseProductVariants(prod.variants);
    // Safely deserialise the FAQ JSON so a malformed/legacy column can never
    // throw while the edit modal is opening (falls back to an empty list).
    let parsedFaq: ProductForm["faq"] = [];
    try {
      const parsed = JSON.parse(prod.faq || "[]") as unknown;
      if (Array.isArray(parsed)) parsedFaq = parsed as ProductForm["faq"];
    } catch {
      parsedFaq = [];
    }
    setProductForm({
      title: prod.title,
      slug: prod.slug,
      description: prod.description,
      categoryId: prod.categoryId,
      basePrice: String(prod.basePrice),
      metaTitle: prod.metaTitle || "",
      metaDescription: prod.metaDescription || "",
      canonicalUrl: prod.canonicalUrl || "",
      indexStatus: prod.indexStatus,
      published: prod.published,
      featured: prod.featured,
      variants: parsedVariants,
      faq: parsedFaq,
    });
    if (parsedVariants.length > 0) {
      setActiveColorForSizeAdd(parsedVariants[0].color);
    }
    setShowProductModal(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProduct) {
      const res = await executeAdminAction("updateProduct", { id: editingProduct.id, ...productForm });
      const updatedProduct = res.data?.product;
      if (res.success && updatedProduct) {
        setProducts((prev) =>
          prev.map((product) =>
            product.id === editingProduct.id ? (updatedProduct as ProductPayload) : product,
          ),
        );
        setShowProductModal(false);
        void refreshDashboard();
      }
    } else {
      const res = await executeAdminAction("createProduct", productForm);
      const createdProduct = res.data?.product;
      if (res.success && createdProduct) {
        setProducts((prev) => [createdProduct as ProductPayload, ...prev]);
        setShowProductModal(false);
        void refreshDashboard();
      }
    }
  };

  const handleDeleteProduct = async (id: string) => {
    await confirm({
      title: "حذف محصول",
      description: "آیا از حذف این محصول به طور کامل از آرشیو اطمینان دارید؟",
      confirmText: "حذف",
      cancelText: "انصراف",
      variant: "danger",
      onConfirm: async () => {
        const res = await executeAdminAction("deleteProduct", { id });
        if (res.success) {
          setProducts((prev) => prev.filter((p) => p.id !== id));
          void refreshDashboard();
        }
      },
    });
  };

  // IMAGE & GALLERY helpers
  const handleAddImageUrl = (colorKey: string, url: string) => {
    if (!url.trim()) return;
    setProductForm((prev) => {
      const updatedVariants = prev.variants.map((v) => {
        if (v.color === colorKey) {
          return { ...v, images: [...v.images, url.trim()] };
        }
        return v;
      });
      return { ...prev, variants: updatedVariants };
    });
  };

  const handleRemoveImageUrl = (colorKey: string, indexToRemove: number) => {
    setProductForm((prev) => {
      const updatedVariants = prev.variants.map((v) => {
        if (v.color === colorKey) {
          return { ...v, images: v.images.filter((_url, idx) => idx !== indexToRemove) };
        }
        return v;
      });
      return { ...prev, variants: updatedVariants };
    });
  };

  const handleMoveImage = (colorKey: string, index: number, direction: "left" | "right") => {
    setProductForm((prev) => {
      const updatedVariants = prev.variants.map((v) => {
        if (v.color === colorKey) {
          const images = [...v.images];
          const targetIndex = direction === "left" ? index - 1 : index + 1;
          if (targetIndex >= 0 && targetIndex < images.length) {
            const temp = images[index];
            images[index] = images[targetIndex];
            images[targetIndex] = temp;
          }
          return { ...v, images };
        }
        return v;
      });
      return { ...prev, variants: updatedVariants };
    });
  };

  // VISUAL VARIANT EDITOR helpers
  const handleAddColorVariant = () => {
    const { color, colorName } = newColorInput;
    const resolvedColor = resolveProductColor(color);
    if (!resolvedColor) {
      toast.error("این نام رنگ در پالت Tailwind یا رنگ‌های سفارشی مجاز وجود ندارد.");
      return;
    }
    if (!colorName.trim()) {
      toast.error("نام نمایشی رنگ را وارد کنید.");
      return;
    }
    if (productForm.variants.some((variant) => variant.color === resolvedColor.key)) {
      toast.warning("این رنگ از قبل تعریف شده است.");
      return;
    }
    const newColorBlock: ProductVariantForm = {
      ...toStoredProductColor(resolvedColor),
      colorName: colorName.trim(),
      images: ["/images/bra-luxury.jpg"],
      sizes: [],
    };
    setProductForm((prev) => ({
      ...prev,
      variants: [...prev.variants, newColorBlock],
    }));
    setActiveColorForSizeAdd(resolvedColor.key);
    setNewColorInput({ color: "", colorName: "" });
  };

  const handleRemoveColorVariant = (colorKey: string) => {
    confirm({
      title: "حذف رنگ",
      description: "آیا مایل به حذف کامل این رنگ و سایزهای مربوط به آن هستید؟",
      confirmText: "حذف",
      cancelText: "انصراف",
      variant: "danger",
      onConfirm: () => {
        setProductForm((prev) => ({
          ...prev,
          variants: prev.variants.filter((v) => v.color !== colorKey),
        }));
        if (activeColorForSizeAdd === colorKey) {
          setActiveColorForSizeAdd("");
        }
      },
    });
  };

  const handleAddSizeToColor = (colorKey: string) => {
    const { size, stock, sku, priceOverride } = newSizeInput;
    if (!size.trim()) return;
    const parsedStock = stock.trim() === "" ? 0 : Number(stock);
    if (!Number.isInteger(parsedStock) || parsedStock < 0) {
      toast.error("موجودی باید یک عدد صحیح صفر یا بیشتر باشد.");
      return;
    }

    setProductForm((prev) => {
      const updatedVariants = prev.variants.map((v) => {
        if (v.color === colorKey) {
          if (v.sizes.some((s: ProductVariantSize) => s.size === size)) {
            toast.warning("این سایز از قبل تعریف شده است.");
            return v;
          }
          const newSizeBlock = {
            size,
            stock: parsedStock,
            sku: sku.trim() || `SKU-${Date.now()}-${size}`,
            priceOverride: priceOverride ? parseInt(priceOverride) : null,
          };
          return { ...v, sizes: [...v.sizes, newSizeBlock] };
        }
        return v;
      });
      return { ...prev, variants: updatedVariants };
    });

    // Reset inputs
    setNewSizeInput({ size: "75B", stock: "0", sku: "", priceOverride: "" });
  };

  const handleRemoveSizeFromColor = (colorKey: string, sizeKey: string) => {
    setProductForm((prev) => {
      const updatedVariants = prev.variants.map((v) => {
        if (v.color === colorKey) {
          return { ...v, sizes: v.sizes.filter((s: ProductVariantSize) => s.size !== sizeKey) };
        }
        return v;
      });
      return { ...prev, variants: updatedVariants };
    });
  };

  const handleUpdateStockQuantity = (colorKey: string, sizeKey: string, newStock: number) => {
    if (!Number.isInteger(newStock) || newStock < 0) {
      toast.error("موجودی نمی‌تواند منفی باشد.");
      return;
    }
    setProductForm((prev) => {
      const updatedVariants = prev.variants.map((v) => {
        if (v.color === colorKey) {
          const updatedSizes = v.sizes.map((s: ProductVariantSize) => {
            if (s.size === sizeKey) {
              return { ...s, stock: newStock };
            }
            return s;
          });
          return { ...v, sizes: updatedSizes };
        }
        return v;
      });
      return { ...prev, variants: updatedVariants };
    });
  };

  // 2. CATEGORY CRUD helpers
  const handleOpenAddCategory = () => {
    setEditingCategory(null);
    setCategoryForm({
      name: "",
      slug: "",
      parentId: "",
      sortOrder: "0",
      metaTitle: "",
      metaDescription: "",
      introText: "",
      buyingGuideTitle: "",
      buyingGuide: "",
      faqs: [],
    });
    setShowCategoryModal(true);
  };

  /**
   * Opens the category creation form with a chosen parent pre-selected, so the
   * admin only has to fill in name/slug. The real database id of `parent` is
   * written straight into `categoryForm.parentId` — the same form and save path
   * used for root categories, so no duplicate API/validation logic is needed.
   */
  const handleOpenAddSubcategory = (parent: CategoryPayload) => {
    setEditingCategory(null);
    setCategoryForm({
      name: "",
      slug: "",
      parentId: parent.id,
      sortOrder: "0",
      metaTitle: "",
      metaDescription: "",
      introText: "",
      buyingGuideTitle: "",
      buyingGuide: "",
      faqs: [],
    });
    setShowCategoryModal(true);
  };

  /**
   * Re-reads the category tree from the server and synchronises local state.
   *
   * `/api/categories` is served with `Cache-Control: public, s-maxage=300`, so
   * a plain `fetch` after a mutation can return a stale shared/CDN-cached copy
   * — which is why a newly created category sometimes only appeared after a
   * manual page refresh. Every other admin fetch opts out of caching with
   * `cache: "no-store"`; this helper does the same so the tree always reflects
   * what was actually written to the database.
   */
  const refreshCategories = async (): Promise<CategoryPayload[]> => {
    const catRes = await fetch("/api/categories", { cache: "no-store" });
    if (!catRes.ok) {
      throw new Error("دریافت مجدد دسته‌بندی‌ها ناموفق بود.");
    }
    const data = (await catRes.json()) as CategoryPayload[];
    setCategories(data);
    return data;
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const type = editingCategory ? "update" : "create";
    const res = await executeAdminAction("manageCategory", {
      type,
      id: editingCategory?.id,
      name: categoryForm.name,
      slug: categoryForm.slug,
      parentId: categoryForm.parentId,
      sortOrder: categoryForm.sortOrder,
      seoContent: {
        metaTitle: categoryForm.metaTitle || null,
        metaDescription: categoryForm.metaDescription || null,
        introText: categoryForm.introText || null,
        buyingGuideTitle: categoryForm.buyingGuideTitle || null,
        buyingGuide: categoryForm.buyingGuide
          ? categoryForm.buyingGuide.split("\n").filter(Boolean)
          : null,
        faqs: categoryForm.faqs || [],
      },
    });
    // Only touch the UI after the database write succeeded, and sync it with the
    // authoritative server state (never a local-only/optimistic value).
    if (res.success) {
      try {
        await refreshCategories();
      } catch (err) {
        showNotification(
          err instanceof Error ? err.message : "همگام‌سازی دسته‌بندی‌ها ناموفق بود.",
          true,
        );
      }
      setShowCategoryModal(false);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    await confirm({
      title: "حذف دسته‌بندی",
      description: "آیا از حذف این دسته‌بندی مطمئن هستید؟",
      confirmText: "حذف",
      cancelText: "انصراف",
      variant: "danger",
      onConfirm: async () => {
        const res = await executeAdminAction("manageCategory", { type: "delete", id });
        if (res.success) {
          // Reload the tree (no-store, so never a stale cached copy) so the
          // deleted subcategory disappears from the parent's children list too,
          // not just from the top level.
          try {
            await refreshCategories();
          } catch (err) {
            showNotification(
              err instanceof Error ? err.message : "همگام‌سازی دسته‌بندی‌ها ناموفق بود.",
              true,
            );
          }
        }
      },
    });
  };

  // 3. ARTICLE CRUD helpers
  const handleOpenAddArticle = () => {
    setEditingArticle(null);
    setArticleForm({
      title: "",
      slug: "",
      excerpt: "",
      content: "",
      featuredImage: "",
      categoryId: categories[0]?.id || "",
      metaTitle: "",
      metaDescription: "",
      canonicalUrl: "",
      indexStatus: true,
      publishStatus: "Draft",
    });
    setShowArticleModal(true);
  };

  const handleOpenEditArticle = (art: ArticlePayload) => {
    setEditingArticle(art);
    setArticleForm({
      title: art.title,
      slug: art.slug,
      excerpt: art.excerpt,
      content: art.content,
      featuredImage: art.featuredImage,
      categoryId: art.categoryId,
      metaTitle: art.metaTitle || "",
      metaDescription: art.metaDescription || "",
      canonicalUrl: art.canonicalUrl || "",
      indexStatus: art.indexStatus,
      publishStatus: art.publishStatus,
    });
    setShowArticleModal(true);
  };

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingArticle) {
      const res = await executeAdminAction("updateArticle", { id: editingArticle.id, ...articleForm });
      const updatedArticle = res.data?.article;
      if (res.success && updatedArticle) {
        setArticles((prev) =>
          prev.map((article) =>
            article.id === editingArticle.id ? (updatedArticle as ArticlePayload) : article,
          ),
        );
        setShowArticleModal(false);
      }
    } else {
      const res = await executeAdminAction("createArticle", articleForm);
      const createdArticle = res.data?.article;
      if (res.success && createdArticle) {
        setArticles((prev) => [createdArticle as ArticlePayload, ...prev]);
        setShowArticleModal(false);
      }
    }
  };

  const handleDeleteArticle = async (id: string) => {
    await confirm({
      title: "حذف مقاله",
      description: "آیا از حذف این مقاله ژورنالی مطمئن هستید؟",
      confirmText: "حذف",
      cancelText: "انصراف",
      variant: "danger",
      onConfirm: async () => {
        const res = await executeAdminAction("deleteArticle", { id });
        if (res.success) {
          setArticles((prev) => prev.filter((a) => a.id !== id));
        }
      },
    });
  };

  // 5. REVIEW moderation helpers
  const handleUpdateReviewStatus = async (id: string, moderationStatus: string, reply: string) => {
    const res = await executeAdminAction("updateReviewStatus", { id, moderationStatus, reply });
    if (res.success) {
      setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, moderationStatus, reply } : r)));
      setActiveReviewReply(null);
    }
  };

  const handleDeleteReview = async (id: string) => {
    await confirm({
      title: "حذف دیدگاه",
      description: "آیا مایل به حذف کامل این دیدگاه هستید؟",
      confirmText: "حذف",
      cancelText: "انصراف",
      variant: "danger",
      onConfirm: async () => {
        const res = await executeAdminAction("deleteReview", { id });
        if (res.success) {
          setReviews((prev) => prev.filter((r) => r.id !== id));
        }
      },
    });
  };

  // 6. DISCOUNT CRUD helpers
  const handleOpenAddDiscount = () => {
    const today = new Date();
    const future = new Date(today.getTime() + 15 * 24 * 60 * 60 * 1000);
    setEditingDiscount(null);
    setDiscountForm({
      code: "",
      type: "Percent",
      value: "",
      minimumPurchaseAmount: "0",
      startsAt: today.toISOString().split("T")[0],
      expiresAt: future.toISOString().split("T")[0],
      usageLimit: "100",
      isActive: true,
    });
    setShowDiscountModal(true);
  };

  const handleOpenEditDiscount = (discount: DiscountCodePayload) => {
    setEditingDiscount(discount);
    setDiscountForm({
      code: discount.code,
      type: discount.type,
      value: String(discount.value),
      minimumPurchaseAmount: String(discount.minimumPurchaseAmount),
      startsAt: new Date(discount.startsAt).toISOString().split("T")[0],
      expiresAt: new Date(discount.expiresAt).toISOString().split("T")[0],
      usageLimit: String(discount.usageLimit),
      isActive: discount.isActive,
    });
    setShowDiscountModal(true);
  };

  const handleSaveDiscount = async (e: React.FormEvent) => {
    e.preventDefault();
    const action = editingDiscount ? "updateDiscount" : "createDiscount";
    const res = await executeAdminAction(action, {
      ...(editingDiscount ? { id: editingDiscount.id } : {}),
      ...discountForm,
    });
    const savedDiscount = res.data?.discountCode;
    if (res.success && savedDiscount) {
      const typed = savedDiscount as DiscountCodePayload;
      setDiscountCodes((prev) =>
        editingDiscount
          ? prev.map((discount) => discount.id === editingDiscount.id ? typed : discount)
          : [typed, ...prev],
      );
      setEditingDiscount(null);
      setShowDiscountModal(false);
    }
  };

  const handleDeleteDiscount = async (id: string) => {
    await confirm({
      title: "حذف کد کوپن",
      description: "آیا مایل به حذف کامل این کد کوپن هستید؟",
      confirmText: "حذف",
      cancelText: "انصراف",
      variant: "danger",
      onConfirm: async () => {
        const res = await executeAdminAction("deleteDiscount", { id });
        if (res.success) {
          const deactivated = res.data?.deactivated === true;
          setDiscountCodes((prev) =>
            deactivated
              ? prev.map((discount) => discount.id === id ? { ...discount, isActive: false } : discount)
              : prev.filter((discount) => discount.id !== id),
          );
        }
      },
    });
  };

  // 7. USER management helpers
  const handleUpdateUserRole = async (id: string, role: string) => {
    const roleLabel = ROLE_LABELS[role as keyof typeof ROLE_LABELS] || role;
    await confirm({
      title: "تغییر نقش کاربر",
      description: `آیا از تغییر نقش این کاربر به «${roleLabel}» اطمینان دارید؟ این عملیات غیرقابل بازگشت است.`,
      confirmText: "تغییر نقش",
      cancelText: "انصراف",
      variant: "danger",
      onConfirm: async () => {
        await executeAdminAction("updateUserRole", { id, role });
      },
    });
  };

  const value: AdminContextValue = {
    activeTab,
    setActiveTab,
    products,
    categories,
    articles,
    reviews,
    discountCodes,
    loading,
    dashboardMetrics,
    dashboardRefreshing,
    refreshDashboard,
    showProductModal,
    setShowProductModal,
    editingProduct,
    setEditingProduct,
    showCategoryModal,
    setShowCategoryModal,
    editingCategory,
    setEditingCategory,
    showArticleModal,
    setShowArticleModal,
    editingArticle,
    setEditingArticle,
    showDiscountModal,
    setShowDiscountModal,
    editingDiscount,
    productForm,
    setProductForm,
    newColorInput,
    setNewColorInput,
    newSizeInput,
    setNewSizeInput,
    activeColorForSizeAdd,
    setActiveColorForSizeAdd,
    categoryForm,
    setCategoryForm,
    articleForm,
    setArticleForm,
    discountForm,
    setDiscountForm,
    activeReviewReply,
    setActiveReviewReply,
    currentUserId,
    currentRole,
    handleOpenAddProduct,
    handleOpenEditProduct,
    handleSaveProduct,
    handleDeleteProduct,
    handleAddImageUrl,
    handleRemoveImageUrl,
    handleMoveImage,
    handleAddColorVariant,
    handleRemoveColorVariant,
    handleAddSizeToColor,
    handleRemoveSizeFromColor,
    handleUpdateStockQuantity,
    handleOpenAddCategory,
    handleOpenAddSubcategory,
    handleSaveCategory,
    handleDeleteCategory,
    handleOpenAddArticle,
    handleOpenEditArticle,
    handleSaveArticle,
    handleDeleteArticle,
    handleUpdateReviewStatus,
    handleDeleteReview,
    handleOpenAddDiscount,
    handleOpenEditDiscount,
    handleSaveDiscount,
    handleDeleteDiscount,
    handleUpdateUserRole,
  };

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}
