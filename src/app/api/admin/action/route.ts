import { Prisma } from "@/generated/prisma/client";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { isAtLeastAdmin, canChangeRoles, normalizeRole } from "@/lib/rbac";
import { articleInputSchema } from "@/lib/articles";
import { productInputSchema, toProductPersistenceData } from "@/lib/productValidation";
import {
  InventoryValidationError,
  cancelOrderInventory,
  validateInventoryEditAgainstReservations,
} from "@/lib/orderInventory";
import { canTransitionOrder } from "@/lib/orderStatus";
import { notifyOrderShipped } from "@/lib/orderNotifications";
import { discountInputSchema, toDiscountPersistenceData } from "@/lib/discountValidation";
import {
  categoryInputSchema,
  assertNoCategoryCycle,
  CategoryValidationError,
} from "@/lib/categoryValidation";
import { releaseOrderDiscount } from "@/lib/discount";
import {
  INVENTORY_LOG_SOURCES,
  recordInventoryChange,
} from "@/lib/inventoryLog";

export async function POST(request: Request) {
  try {
    // 1. Authenticate and enforce RBAC: only ADMIN or OWNER may reach here.
    const session = await auth();
    const currentRole = session?.user?.role;
    const currentUserId = session?.user?.id;
    if (!currentUserId || !currentRole || !isAtLeastAdmin(currentRole)) {
      return NextResponse.json({ error: "شما مجاز به دسترسی به این بخش نیستید." }, { status: 403 });
    }

    const body = (await request.json()) as { action?: string; payload?: Record<string, unknown> };
    const { action, payload = {} } = body;

    if (!action) {
      return NextResponse.json({ error: "اکشن مورد نظر مشخص نشده است." }, { status: 400 });
    }

    // 2. Route administrative actions
    switch (action) {
      
      // PRODUCT mutators
      case "createProduct": {
        const parsedProduct = productInputSchema.safeParse(payload);
        if (!parsedProduct.success) {
          return NextResponse.json(
            { error: parsedProduct.error.issues[0]?.message ?? "اطلاعات محصول معتبر نیست." },
            { status: 400 },
          );
        }

        const persistenceData = toProductPersistenceData(parsedProduct.data);
        const newProduct = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
          const product = await tx.product.create({
            data: persistenceData,
            include: { category: true },
          });
          await recordInventoryChange(tx, {
            productId: product.id,
            productTitle: product.title,
            previousQuantity: 0,
            newQuantity: product.stock,
            reason: "ایجاد محصول و ثبت موجودی اولیه",
            source: INVENTORY_LOG_SOURCES.productCreated,
            actorId: currentUserId,
            recordUnchanged: true,
          });
          return product;
        });
        return NextResponse.json({ success: true, product: newProduct });
      }

      case "updateProduct": {
        const id = typeof payload.id === "string" ? payload.id : "";
        if (!id) {
          return NextResponse.json({ error: "شناسه محصول معتبر نیست." }, { status: 400 });
        }

        const parsedProduct = productInputSchema.safeParse(payload);
        if (!parsedProduct.success) {
          return NextResponse.json(
            { error: parsedProduct.error.issues[0]?.message ?? "اطلاعات محصول معتبر نیست." },
            { status: 400 },
          );
        }

        const persistenceData = toProductPersistenceData(parsedProduct.data);
        const updatedProduct = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
          const currentProduct = await tx.product.findUnique({
            where: { id },
            select: { id: true, title: true, stock: true },
          });
          if (!currentProduct) {
            throw new InventoryValidationError("محصول مورد نظر یافت نشد.", 404);
          }
          await validateInventoryEditAgainstReservations(
            tx,
            id,
            parsedProduct.data.variants,
          );
          const product = await tx.product.update({
            where: { id },
            data: persistenceData,
            include: { category: true },
          });
          await recordInventoryChange(tx, {
            productId: product.id,
            productTitle: product.title,
            previousQuantity: currentProduct.stock,
            newQuantity: product.stock,
            reason: "به‌روزرسانی دستی موجودی توسط مدیر",
            source: INVENTORY_LOG_SOURCES.manualUpdate,
            actorId: currentUserId,
          });
          return product;
        });
        return NextResponse.json({ success: true, product: updatedProduct });
      }

      case "deleteProduct": {
        const { id } = payload as unknown as { id: string };
        // Enforce cascading deletion or block if orders exist (by schema onDelete: Restrict applies)
        const orderCount = await prisma.orderItem.count({ where: { productId: id } });
        if (orderCount > 0) {
          return NextResponse.json({
            error: "حذف این محصول امکان‌پذیر نیست زیرا برای آن در سیستم سفارش ثبت شده است. به جای حذف آن را غیرفعال کنید.",
          }, { status: 400 });
        }
        await prisma.product.delete({ where: { id } });
        return NextResponse.json({ success: true });
      }

      // CATEGORY mutators
      case "manageCategory": {
        const { type, id } = payload as unknown as {
          type: string; id?: string;
        };

        if (type === "create" || type === "update") {
          if (type === "update" && !id) {
            return NextResponse.json(
              { error: "شناسه دسته‌بندی معتبر نیست." },
              { status: 400 },
            );
          }
          const parsed = categoryInputSchema.safeParse(payload);
          if (!parsed.success) {
            return NextResponse.json(
              { error: parsed.error.issues[0]?.message ?? "اطلاعات دسته‌بندی معتبر نیست." },
              { status: 400 },
            );
          }
          const { name, slug, parentId, sortOrder, seoContent } = parsed.data;

          // Slug uniqueness (excluding the record being edited)
          const slugOwner = await prisma.category.findUnique({ where: { slug } });
          if (slugOwner && slugOwner.id !== id) {
            return NextResponse.json(
              { error: "این اسلاگ قبلاً توسط دسته‌بندی دیگری استفاده شده است." },
              { status: 409 },
            );
          }

          // Parent must exist and must not create a cycle / self-parent.
          if (parentId) {
            const parentExists = await prisma.category.findUnique({
              where: { id: parentId },
              select: { id: true },
            });
            if (!parentExists) {
              return NextResponse.json(
                { error: "دسته‌بندی مادر انتخاب‌شده یافت نشد." },
                { status: 400 },
              );
            }
            try {
              await assertNoCategoryCycle(prisma, type === "update" ? id! : "", parentId);
            } catch (err) {
              if (err instanceof CategoryValidationError) {
                return NextResponse.json({ error: err.message }, { status: 400 });
              }
              throw err;
            }
          }

          const data = { name, slug, parentId: parentId || null, sortOrder };

          if (type === "create") {
            const newCat = await prisma.category.create({ data });
            if (seoContent) {
              const buyingGuideStr = Array.isArray(seoContent.buyingGuide)
                ? JSON.stringify(seoContent.buyingGuide)
                : typeof seoContent.buyingGuide === "string"
                  ? seoContent.buyingGuide
                  : null;
              const contentRecord = await prisma.categoryContent.upsert({
                where: { categoryId: newCat.id },
                create: {
                  categoryId: newCat.id,
                  metaTitle: seoContent.metaTitle || null,
                  metaDescription: seoContent.metaDescription || null,
                  introText: seoContent.introText || null,
                  buyingGuideTitle: seoContent.buyingGuideTitle || null,
                  buyingGuide: buyingGuideStr,
                },
                update: {
                  metaTitle: seoContent.metaTitle || null,
                  metaDescription: seoContent.metaDescription || null,
                  introText: seoContent.introText || null,
                  buyingGuideTitle: seoContent.buyingGuideTitle || null,
                  buyingGuide: buyingGuideStr,
                },
              });
              if (Array.isArray(seoContent.faqs)) {
                await prisma.categoryFAQ.deleteMany({
                  where: { categoryContentId: contentRecord.id },
                });
                for (let i = 0; i < seoContent.faqs.length; i++) {
                  const f = seoContent.faqs[i];
                  if (f.question?.trim() && f.answer?.trim()) {
                    await prisma.categoryFAQ.create({
                      data: {
                        categoryContentId: contentRecord.id,
                        question: f.question.trim(),
                        answer: f.answer.trim(),
                        order: typeof f.order === "number" ? f.order : i,
                      },
                    });
                  }
                }
              }
            }
            return NextResponse.json({ success: true, category: newCat });
          }

          const updatedCat = await prisma.category.update({ where: { id: id! }, data });
          if (seoContent) {
            const buyingGuideStr = Array.isArray(seoContent.buyingGuide)
              ? JSON.stringify(seoContent.buyingGuide)
              : typeof seoContent.buyingGuide === "string"
                ? seoContent.buyingGuide
                : null;
            const contentRecord = await prisma.categoryContent.upsert({
              where: { categoryId: updatedCat.id },
              create: {
                categoryId: updatedCat.id,
                metaTitle: seoContent.metaTitle || null,
                metaDescription: seoContent.metaDescription || null,
                introText: seoContent.introText || null,
                buyingGuideTitle: seoContent.buyingGuideTitle || null,
                buyingGuide: buyingGuideStr,
              },
              update: {
                metaTitle: seoContent.metaTitle || null,
                metaDescription: seoContent.metaDescription || null,
                introText: seoContent.introText || null,
                buyingGuideTitle: seoContent.buyingGuideTitle || null,
                buyingGuide: buyingGuideStr,
              },
            });
            if (Array.isArray(seoContent.faqs)) {
              await prisma.categoryFAQ.deleteMany({
                where: { categoryContentId: contentRecord.id },
              });
              for (let i = 0; i < seoContent.faqs.length; i++) {
                const f = seoContent.faqs[i];
                if (f.question?.trim() && f.answer?.trim()) {
                  await prisma.categoryFAQ.create({
                    data: {
                      categoryContentId: contentRecord.id,
                      question: f.question.trim(),
                      answer: f.answer.trim(),
                      order: typeof f.order === "number" ? f.order : i,
                    },
                  });
                }
              }
            }
          }
          return NextResponse.json({ success: true, category: updatedCat });
        }

        if (type === "delete") {
          // Block category deletion if products are assigned
          const productCount = await prisma.product.count({ where: { categoryId: id } });
          const articleCount = await prisma.article.count({ where: { categoryId: id } });
          const childCats = await prisma.category.count({ where: { parentId: id } });

          if (childCats > 0) {
            return NextResponse.json({
              error: "این دسته دارای زیردسته است. ابتدا زیردسته‌ها را حذف یا به دسته دیگری منتقل کنید.",
            }, { status: 400 });
          }
          if (productCount > 0) {
            return NextResponse.json({
              error: "حذف این دسته امکان‌پذیر نیست زیرا محصول به آن اختصاص یافته است. ابتدا محصولات را به دسته دیگری منتقل کنید.",
            }, { status: 400 });
          }
          if (articleCount > 0) {
            return NextResponse.json({
              error: "حذف این دسته امکان‌پذیر نیست زیرا مقاله به آن اختصاص یافته است. ابتدا مقالات را به دسته دیگری منتقل کنید.",
            }, { status: 400 });
          }

          await prisma.category.delete({ where: { id: id! } });
          return NextResponse.json({ success: true });
        }
        break;
      }

      // ORDER mutators
      case "updateOrderStatus": {
        const id = typeof payload.id === "string" ? payload.id : "";
        const status = typeof payload.status === "string" ? payload.status : "";
        const trackingCode = typeof payload.trackingCode === "string" ? payload.trackingCode : "";
        if (!id) {
          return NextResponse.json({ error: "شناسه سفارش معتبر نیست." }, { status: 400 });
        }

        const current = await prisma.order.findUnique({ where: { id } });
        if (!current) {
          return NextResponse.json({ error: "سفارش یافت نشد." }, { status: 404 });
        }
        const transition = canTransitionOrder(current.status, status, current.paymentStatus);
        if (!transition.allowed) {
          return NextResponse.json({ error: transition.error }, { status: 409 });
        }

        if (transition.next === "Cancelled") {
          await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
            const cancelled = await cancelOrderInventory(tx, id);
            if (cancelled.paymentStatus !== "Paid") await releaseOrderDiscount(tx, id);
            return cancelled;
          });
        } else {
          await prisma.order.update({
            where: { id },
            data: {
              status: transition.next,
              shippingStatus: transition.shippingStatus,
              trackingCode: trackingCode || null,
            },
          });
        }

        const updatedOrder = await prisma.order.findUniqueOrThrow({
          where: { id },
          include: {
            items: true,
            user: { select: { id: true, name: true, phone: true } },
          },
        });

        // Notify the customer once the order actually reaches "Shipped" and a
        // tracking code exists. Deliberately AFTER the DB write and outside any
        // transaction: the status change is authoritative, and a provider
        // outage must never roll it back. The outcome is returned so the admin
        // UI can say "saved, but not notified" instead of implying success.
        let notification: { sent: boolean; reason?: string } | undefined;
        if (transition.next === "Shipped") {
          const result = await notifyOrderShipped({
            orderId: updatedOrder.id,
            phone: updatedOrder.user?.phone,
            trackingCode: updatedOrder.trackingCode,
          });
          notification = result.sent ? { sent: true } : { sent: false, reason: result.reason };
        }

        return NextResponse.json({ success: true, order: updatedOrder, notification });
      }

      // ARTICLE mutators
      case "createArticle": {
        const parsedArticle = articleInputSchema.safeParse(payload);
        if (!parsedArticle.success) {
          return NextResponse.json(
            { error: parsedArticle.error.issues[0]?.message ?? "اطلاعات مقاله معتبر نیست." },
            { status: 400 },
          );
        }

        const newArticle = await prisma.article.create({
          data: parsedArticle.data,
          include: { category: true },
        });
        return NextResponse.json({ success: true, article: newArticle });
      }

      case "updateArticle": {
        const id = typeof payload.id === "string" ? payload.id : "";
        if (!id) {
          return NextResponse.json({ error: "شناسه مقاله معتبر نیست." }, { status: 400 });
        }

        const parsedArticle = articleInputSchema.safeParse(payload);
        if (!parsedArticle.success) {
          return NextResponse.json(
            { error: parsedArticle.error.issues[0]?.message ?? "اطلاعات مقاله معتبر نیست." },
            { status: 400 },
          );
        }

        const updatedArticle = await prisma.article.update({
          where: { id },
          data: parsedArticle.data,
          include: { category: true },
        });
        return NextResponse.json({ success: true, article: updatedArticle });
      }

      case "deleteArticle": {
        const { id } = payload as unknown as { id: string };
        await prisma.article.delete({ where: { id } });
        return NextResponse.json({ success: true });
      }

      // REVIEW moderation mutators
      case "updateReviewStatus": {
        const { id, moderationStatus, reply } = payload as unknown as { id: string; moderationStatus: string; reply?: string };
        // Validate the moderation status so an invalid/malformed value can
        // never be written into the Review column (only the three known states
        // are accepted) and keep the admin reply within a sane length.
        const MODERATION_STATUSES = ["Pending", "Approved", "Rejected"];
        if (!id || !MODERATION_STATUSES.includes(moderationStatus)) {
          return NextResponse.json({ error: "وضعیت بررسی دیدگاه نامعتبر است." }, { status: 400 });
        }
        if (reply && reply.trim().length > 2_000) {
          return NextResponse.json({ error: "پاسخ مدیر بیش از حد طولانی است." }, { status: 400 });
        }
        const updatedReview = await prisma.review.update({
          where: { id },
          data: {
            moderationStatus,
            reply: (reply && reply.trim()) || null,
          },
        });
        return NextResponse.json({ success: true, review: updatedReview });
      }

      case "deleteReview": {
        const { id } = payload as unknown as { id: string };
        await prisma.review.delete({ where: { id } });
        return NextResponse.json({ success: true });
      }

      // DISCOUNT CODE mutators
      case "createDiscount":
      case "updateDiscount": {
        if (action === "updateDiscount" && typeof payload.id !== "string") {
          return NextResponse.json({ error: "شناسه کوپن معتبر نیست." }, { status: 400 });
        }
        const parsedDiscount = discountInputSchema.safeParse(payload);
        if (!parsedDiscount.success) {
          return NextResponse.json(
            { error: parsedDiscount.error.issues[0]?.message ?? "اطلاعات کوپن معتبر نیست." },
            { status: 400 },
          );
        }
        const data = toDiscountPersistenceData(parsedDiscount.data);
        const discountCode = action === "createDiscount"
          ? await prisma.discountCode.create({ data })
          : await prisma.discountCode.update({
              where: { id: typeof payload.id === "string" ? payload.id : "" },
              data,
            });
        return NextResponse.json({ success: true, discountCode });
      }

      case "deleteDiscount": {
        const id = typeof payload.id === "string" ? payload.id : "";
        if (!id) return NextResponse.json({ error: "شناسه کوپن معتبر نیست." }, { status: 400 });
        const usageCount = await prisma.discountCodeUsage.count({ where: { discountCodeId: id } });
        if (usageCount > 0) {
          await prisma.discountCode.update({ where: { id }, data: { isActive: false } });
          return NextResponse.json({ success: true, deactivated: true });
        }
        await prisma.discountCode.delete({ where: { id } });
        return NextResponse.json({ success: true, deactivated: false });
      }

      // USER role mutator (OWNER-only — prevents privilege escalation)
      case "updateUserRole": {
        // Only the OWNER may change roles. ADMIN cannot promote/demote users.
        if (!canChangeRoles(currentRole)) {
          return NextResponse.json(
            { error: "تنها مالک سامانه مجاز به تغییر نقش کاربران است." },
            { status: 403 },
          );
        }

        const { id, role } = payload as unknown as { id: string; role: string };

        if (!id || typeof id !== "string") {
          return NextResponse.json({ error: "شناسه کاربر نامعتبر است." }, { status: 400 });
        }

        // Validate & sanitize the requested role. Reject anything that is not one
        // of the three known roles — this is the primary anti-escalation guard.
        const normalizedRole = normalizeRole(role);
        if (!normalizedRole) {
          return NextResponse.json({ error: "نقش کاربری نامعتبر است." }, { status: 400 });
        }

        // Block self role change entirely (prevents self-demotion / lockout).
        if (id === currentUserId) {
          return NextResponse.json(
            { error: "شما نمی‌توانید نقش کاربری خود را تغییر دهید." },
            { status: 400 },
          );
        }

        // Resolve the target to guard against destroying the last OWNER (lockout).
        const target = await prisma.user.findUnique({
          where: { id },
          select: { id: true, role: true },
        });
        if (!target) {
          return NextResponse.json({ error: "کاربر مورد نظر یافت نشد." }, { status: 404 });
        }

        // Prevent removing the only remaining OWNER.
        if (target.role === "OWNER" && normalizedRole !== "OWNER") {
          const ownerCount = await prisma.user.count({ where: { role: "OWNER" } });
          if (ownerCount <= 1) {
            return NextResponse.json(
              { error: "امکان تغییر نقش تنها مالک سامانه وجود ندارد." },
              { status: 400 },
            );
          }
        }

        // Persist the role change AND its audit entry in a single transaction.
        // This guarantees a role change can never occur without a corresponding
        // history row (atomic: if either write fails, both are rolled back).
        const [updatedUser] = await prisma.$transaction([
          prisma.user.update({
            where: { id },
            data: { role: normalizedRole },
          }),
          prisma.roleAuditLog.create({
            data: {
              actorId: currentUserId,
              targetUserId: id,
              previousRole: target.role,
              newRole: normalizedRole,
            },
          }),
        ]);
        return NextResponse.json({ success: true, user: updatedUser });
      }

      default:
        return NextResponse.json({ error: "اکشن ارسالی نامعتبر است." }, { status: 400 });
    }

    return NextResponse.json({ error: "اکشن انجام نشد." }, { status: 400 });
  } catch (error) {
    if (error instanceof InventoryValidationError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("Admin Action API Error:", error);
    const message = error instanceof Error ? error.message : "خطایی در انجام عملیات پیش آمد.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
