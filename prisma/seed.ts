import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

import {
  calculateProductStock,
  parseProductVariants,
} from "../src/lib/inventory";
import {
  INVENTORY_LOG_SOURCES,
  recordInventoryChange,
} from "../src/lib/inventoryLog";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({
  adapter,
});

async function main() {
  console.log(
    "Starting database seeding with strict 3-images, 3-colors, and 3-sizes per product...",
  );

  // 1. Clear existing data in correct dependency order
  await prisma.review.deleteMany();
  await prisma.inventoryLog.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.article.deleteMany();
  await prisma.promotion.deleteMany();
  await prisma.product.deleteMany();

  // Clean categories by breaking self-references first
  await prisma.category.updateMany({
    data: { parentId: null },
  });
  await prisma.category.deleteMany();

  await prisma.discountCode.deleteMany();
  await prisma.user.deleteMany();

  console.log("Cleared old database records.");

  // 2. Create Users
  // OWNER user (full access incl. user/role management)
  const adminUser = await prisma.user.create({
    data: {
      phone: "09121111111",
      role: "OWNER",
      name: "مدیریت لباس زیر زنانه",
      addresses: JSON.stringify([
        {
          id: "addr_1",
          title: "دفتر مرکزی",
          receiver: "پشتیبانی لباس زیر زنانه",
          phone: "09121111111",
          province: "تهران",
          city: "تهران",
          address: "خیابان ولیعصر، بالاتر از میدان ونک، برج نگار، طبقه ۱۰",
          postalCode: "1435678901",
        },
      ]),
    },
  });

  // ADMIN user (content & operations management, no user/role management)
  await prisma.user.create({
    data: {
      phone: "09222222222",
      role: "ADMIN",
      name: "کارشناس فروشگاه",
      addresses: JSON.stringify([
        {
          id: "addr_3",
          title: "دفتر فروش",
          receiver: "کارشناس فروشگاه",
          phone: "09222222222",
          province: "تهران",
          city: "تهران",
          address: "خیابان آزادی، مجتمع تجاری الماس، طبقه ۳",
          postalCode: "1456789012",
        },
      ]),
    },
  });

  // Regular Customer
  const customerUser = await prisma.user.create({
    data: {
      phone: "09123456789",
      role: "CUSTOMER",
      name: "سارا احمدی",
      addresses: JSON.stringify([
        {
          id: "addr_2",
          title: "خانه",
          receiver: "سارا احمدی",
          phone: "09123456789",
          province: "تهران",
          city: "تهران",
          address: "خیابان شریعتی، کوچه یاس، پلاک ۴، واحد ۲",
          postalCode: "1939512345",
        },
      ]),
    },
  });

  console.log("Created Users: OWNER, ADMIN and Customer.");

  // 3. Create the complete Category hierarchy (idempotent — safe to rerun).
  //
  // The canonical store tree: main categories with their subcategories.
  // Every node is upserted by its stable English slug, so re-running the seed
  // (or running it against a database that already has categories) never
  // produces duplicates. Same-named subcategories under different parents
  // (e.g. «فانتزی» under سوتین and under ست لباس زیر) are separate records
  // with their own slugs.
  const categoriesData = [
    {
      name: "سوتین",
      slug: "bras",
      sortOrder: 1,
      subcategories: [
        { name: "فنردار", slug: "underwired-bras", sortOrder: 1 },
        { name: "بدون فنر", slug: "wireless-bras", sortOrder: 2 },
        { name: "فانتزی", slug: "fancy-bras", sortOrder: 3 },
        { name: "توری اسفنجی", slug: "lace-bras", sortOrder: 4 },
      ],
    },
    {
      name: "شورت",
      slug: "panties",
      sortOrder: 2,
      subcategories: [
        { name: "شورت نخی", slug: "cotton-panties", sortOrder: 1 },
        { name: "شورت فانتزی", slug: "fancy-panties", sortOrder: 2 },
        {
          name: "لامبادا و بکلس",
          slug: "thong-backless-panties",
          sortOrder: 3,
        },
        { name: "شورت توری", slug: "lace-panties", sortOrder: 4 },
      ],
    },
    {
      name: "ست لباس زیر",
      slug: "lingerie-sets",
      sortOrder: 3,
      subcategories: [
        { name: "فانتزی", slug: "fancy-sets", sortOrder: 1 },
        { name: "توری", slug: "lace-sets", sortOrder: 2 },
        { name: "ساتن", slug: "satin-sets", sortOrder: 3 },
      ],
    },
    {
      name: "لباس خواب",
      slug: "sleepwear",
      sortOrder: 4,
      subcategories: [
        { name: "لباس خواب ساتن", slug: "satin-sleepwear", sortOrder: 1 },
        { name: "روبدوشامبر", slug: "robes", sortOrder: 2 },
        { name: "ست نخی", slug: "cotton-sets", sortOrder: 3 },
      ],
    },
    {
      name: "بادی و جوراب",
      slug: "bodysuits-hosiery",
      sortOrder: 5,
      subcategories: [
        { name: "جوراب شلواری", slug: "tights", sortOrder: 1 },
        { name: "بند جوراب", slug: "garter-belts", sortOrder: 2 },
        { name: "جوراب", slug: "stockings", sortOrder: 3 },
        { name: "بادی توری", slug: "lace-bodysuits", sortOrder: 4 },
        { name: "بادی ساده", slug: "plain-bodysuits", sortOrder: 5 },
        { name: "بادی فانتزی", slug: "fancy-bodysuits", sortOrder: 6 },
      ],
    },
    {
      name: "اسپرت",
      slug: "sportswear",
      sortOrder: 6,
      subcategories: [
        { name: "سوتین اسپرت", slug: "sports-bras", sortOrder: 1 },
        { name: "نیم تنه", slug: "sports-vests", sortOrder: 2 },
        { name: "لگ", slug: "leggings", sortOrder: 3 },
        { name: "ست ورزشی", slug: "sports-sets", sortOrder: 4 },
      ],
    },
    {
      name: "اکسسوری",
      slug: "accessories",
      sortOrder: 7,
      subcategories: [],
    },
  ];

  const categoriesMap: Record<string, string> = {};
  const subcategoriesMap: Record<string, string> = {};

  /** Upsert a category by its stable slug; keeps the tree free of duplicates. */
  async function ensureCategory(
    name: string,
    slug: string,
    parentId: string | null,
    sortOrder: number,
  ): Promise<string> {
    const existing = await prisma.category.findUnique({ where: { slug } });
    if (existing) {
      await prisma.category.update({
        where: { id: existing.id },
        data: { name, parentId, sortOrder },
      });
      return existing.id;
    }
    const created = await prisma.category.create({
      data: { name, slug, parentId, sortOrder },
    });
    return created.id;
  }

  for (const cat of categoriesData) {
    const parentId = await ensureCategory(
      cat.name,
      cat.slug,
      null,
      cat.sortOrder,
    );
    categoriesMap[cat.slug] = parentId;

    for (const sub of cat.subcategories) {
      subcategoriesMap[sub.slug] = await ensureCategory(
        sub.name,
        sub.slug,
        parentId,
        sub.sortOrder,
      );
    }
  }

  console.log("Created the complete Category hierarchy (idempotent).");

  // 4. Create exactly 2 products per category (Total 8 products), with:
  // - 3 product colors (rose, black, cream)
  // - 3 sizes per color (S, M, L or 75B, 80B, 85B)
  // - 3 images per color variant (1 main, 2 gallery)
  const productsData = [
    // === CATEGORY 1: PANTIES (شورت نخی) ===
    {
      title: "شورت نخی ضد حساسیت پک سه عددی مدل الیا",
      slug: "elya-anti-allergy-cotton-panties-pack",
      description:
        "مجموعه ۳ عددی شورت‌های نخی زنانه با نخ پنبه ۱۰۰٪ طبیعی ضدحساسیت و بسیار لطیف. ایده آل برای استفاده طولانی مدت روزانه بدون نگرانی از حساسیت‌های پوستی. کشسانی عالی و لبه‌های دوزی شده ظریف برای راحتی کامل.",
      categoryId: subcategoriesMap["cotton-panties"],
      basePrice: 85000,
      published: true,
      featured: true,
      variants: JSON.stringify([
        {
          color: "rose",
          colorName: "صورتی ملایم",
          images: [
            "/images/bra-luxury.jpg",
            "/images/set-lace.jpg",
            "/images/sleepwear-satin.jpg",
          ],
          sizes: [
            {
              size: "S",
              stock: 15,
              sku: "PNT-ELY-ROSE-S",
              priceOverride: null,
            },
            {
              size: "M",
              stock: 20,
              sku: "PNT-ELY-ROSE-M",
              priceOverride: null,
            },
            {
              size: "L",
              stock: 18,
              sku: "PNT-ELY-ROSE-L",
              priceOverride: null,
            },
          ],
        },
        {
          color: "black",
          colorName: "مشکی کلاسیک",
          images: [
            "/images/set-lace.jpg",
            "/images/bra-luxury.jpg",
            "/images/sleepwear-satin.jpg",
          ],
          sizes: [
            { size: "S", stock: 10, sku: "PNT-ELY-BLK-S", priceOverride: null },
            { size: "M", stock: 15, sku: "PNT-ELY-BLK-M", priceOverride: null },
            { size: "L", stock: 12, sku: "PNT-ELY-BLK-L", priceOverride: null },
          ],
        },
        {
          color: "cream",
          colorName: "کرم صدفی",
          images: [
            "/images/sleepwear-satin.jpg",
            "/images/set-lace.jpg",
            "/images/bra-luxury.jpg",
          ],
          sizes: [
            { size: "S", stock: 14, sku: "PNT-ELY-CRM-S", priceOverride: null },
            { size: "M", stock: 22, sku: "PNT-ELY-CRM-M", priceOverride: null },
            { size: "L", stock: 10, sku: "PNT-ELY-CRM-L", priceOverride: null },
          ],
        },
      ]),
      faq: JSON.stringify([
        {
          question: "آیا در شستشو رنگ می‌دهند؟",
          answer: "خیر، الیاف پنبه قبل از دوخت تست ثبات رنگ شده‌اند.",
        },
      ]),
    },
    {
      title: "شورت نخی کمر پهن گن‌دار لیزری مدل کارولین",
      slug: "caroline-laser-cut-cotton-waist-shaper-panty",
      description:
        "شورت فاق بلند نخی با لبه‌های بدون درز (لیزری) مجهز به بخش کمر گن‌دار عریض جهت فرم‌دهی شکم و پهلو. با بافت کاملا لطیف و کشسانی بالا برای راحتی روزانه.",
      categoryId: subcategoriesMap["cotton-panties"],
      basePrice: 98000,
      published: true,
      featured: false,
      variants: JSON.stringify([
        {
          color: "rose",
          colorName: "صورتی ملایم",
          images: [
            "/images/bra-luxury.jpg",
            "/images/set-lace.jpg",
            "/images/sleepwear-satin.jpg",
          ],
          sizes: [
            {
              size: "S",
              stock: 12,
              sku: "PNT-CAR-ROSE-S",
              priceOverride: null,
            },
            {
              size: "M",
              stock: 15,
              sku: "PNT-CAR-ROSE-M",
              priceOverride: null,
            },
            {
              size: "L",
              stock: 20,
              sku: "PNT-CAR-ROSE-L",
              priceOverride: null,
            },
          ],
        },
        {
          color: "black",
          colorName: "مشکی کلاسیک",
          images: [
            "/images/set-lace.jpg",
            "/images/bra-luxury.jpg",
            "/images/sleepwear-satin.jpg",
          ],
          sizes: [
            { size: "S", stock: 8, sku: "PNT-CAR-BLK-S", priceOverride: null },
            { size: "M", stock: 12, sku: "PNT-CAR-BLK-M", priceOverride: null },
            { size: "L", stock: 15, sku: "PNT-CAR-BLK-L", priceOverride: null },
          ],
        },
        {
          color: "cream",
          colorName: "کرم صدفی",
          images: [
            "/images/sleepwear-satin.jpg",
            "/images/set-lace.jpg",
            "/images/bra-luxury.jpg",
          ],
          sizes: [
            { size: "S", stock: 10, sku: "PNT-CAR-CRM-S", priceOverride: null },
            { size: "M", stock: 18, sku: "PNT-CAR-CRM-M", priceOverride: null },
            { size: "L", stock: 14, sku: "PNT-CAR-CRM-L", priceOverride: null },
          ],
        },
      ]),
      faq: JSON.stringify([
        {
          question: "آیا گن آن خیلی سفت است؟",
          answer: "خیر، گن آن از کش پهن نرم و فرم‌دهنده ملایم ساخته شده است.",
        },
      ]),
    },

    // === CATEGORY 2: COTTON UNDERWEAR SETS (پنسوتی / ست نخی) ===
    {
      title: "ست پنسوتی شورت و سوتین نخی کبریتی طرح آوا",
      slug: "ava-ribbed-cotton-sports-lingerie-set",
      description:
        "ست شیک پنسوتی دوخته شده از نخ کبریتی سوپر پنبه با تن‌خوری شیک، اسپرت و فوق‌العاده راحت. فاقد هرگونه فنر و پد پلاستیکی زبر، طراحی ارگونومیک ایده‌آل برای باشگاه، خانه و خواب.",
      categoryId: subcategoriesMap["cotton-sets"],
      basePrice: 290000,
      published: true,
      featured: true,
      variants: JSON.stringify([
        {
          color: "rose",
          colorName: "صورتی ملایم",
          images: [
            "/images/bra-luxury.jpg",
            "/images/set-lace.jpg",
            "/images/sleepwear-satin.jpg",
          ],
          sizes: [
            { size: "S", stock: 8, sku: "SET-AVA-ROSE-S", priceOverride: null },
            {
              size: "M",
              stock: 14,
              sku: "SET-AVA-ROSE-M",
              priceOverride: null,
            },
            {
              size: "L",
              stock: 12,
              sku: "SET-AVA-ROSE-L",
              priceOverride: null,
            },
          ],
        },
        {
          color: "black",
          colorName: "مشکی کلاسیک",
          images: [
            "/images/set-lace.jpg",
            "/images/bra-luxury.jpg",
            "/images/sleepwear-satin.jpg",
          ],
          sizes: [
            { size: "S", stock: 10, sku: "SET-AVA-BLK-S", priceOverride: null },
            { size: "M", stock: 15, sku: "SET-AVA-BLK-M", priceOverride: null },
            { size: "L", stock: 12, sku: "SET-AVA-BLK-L", priceOverride: null },
          ],
        },
        {
          color: "cream",
          colorName: "کرم صدفی",
          images: [
            "/images/sleepwear-satin.jpg",
            "/images/set-lace.jpg",
            "/images/bra-luxury.jpg",
          ],
          sizes: [
            { size: "S", stock: 6, sku: "SET-AVA-CRM-S", priceOverride: null },
            { size: "M", stock: 12, sku: "SET-AVA-CRM-M", priceOverride: null },
            { size: "L", stock: 10, sku: "SET-AVA-CRM-L", priceOverride: null },
          ],
        },
      ]),
      faq: JSON.stringify([
        {
          question: "آیا سوتین آن قزن دارد؟",
          answer: "بله، قزن سه ردیفه ظریف در پشت سوتین تعبیه شده است.",
        },
      ]),
    },
    {
      title: "ست نیم‌تنه و شورت پنسوتی تمام پنبه مدل کارن",
      slug: "karen-pure-cotton-pantry-sports-set",
      description:
        "ست نخی ورزشی و روزانه شامل نیم‌تنه با پد نازک متحرک و شورت ست اسلیپ. تهیه شده از ۱۰۰٪ الیاف کتان خالص با قابلیت عالی جذب رطوبت و عبور جریان هوا.",
      categoryId: subcategoriesMap["cotton-sets"],
      basePrice: 340000,
      published: true,
      featured: false,
      variants: JSON.stringify([
        {
          color: "rose",
          colorName: "صورتی ملایم",
          images: [
            "/images/bra-luxury.jpg",
            "/images/set-lace.jpg",
            "/images/sleepwear-satin.jpg",
          ],
          sizes: [
            { size: "S", stock: 8, sku: "SET-KAR-ROSE-S", priceOverride: null },
            {
              size: "M",
              stock: 12,
              sku: "SET-KAR-ROSE-M",
              priceOverride: null,
            },
            {
              size: "L",
              stock: 15,
              sku: "SET-KAR-ROSE-L",
              priceOverride: null,
            },
          ],
        },
        {
          color: "black",
          colorName: "مشکی کلاسیک",
          images: [
            "/images/set-lace.jpg",
            "/images/bra-luxury.jpg",
            "/images/sleepwear-satin.jpg",
          ],
          sizes: [
            { size: "S", stock: 10, sku: "SET-KAR-BLK-S", priceOverride: null },
            { size: "M", stock: 14, sku: "SET-KAR-BLK-M", priceOverride: null },
            { size: "L", stock: 16, sku: "SET-KAR-BLK-L", priceOverride: null },
          ],
        },
        {
          color: "cream",
          colorName: "کرم صدفی",
          images: [
            "/images/sleepwear-satin.jpg",
            "/images/set-lace.jpg",
            "/images/bra-luxury.jpg",
          ],
          sizes: [
            { size: "S", stock: 5, sku: "SET-KAR-CRM-S", priceOverride: null },
            { size: "M", stock: 10, sku: "SET-KAR-CRM-M", priceOverride: null },
            { size: "L", stock: 15, sku: "SET-KAR-CRM-L", priceOverride: null },
          ],
        },
      ]),
      faq: JSON.stringify([
        {
          question: "آیا پد داخل نیم‌تنه قابل برداشتن است؟",
          answer: "بله، پدها از شیار داخلی به راحتی خارج می‌شوند.",
        },
      ]),
    },

    // === CATEGORY 3: BRAS (سوتین) ===
    {
      title: "سوتین گیپور فرانسوی فنردار مدل رزگلد",
      slug: "rosegold-french-lace-underwired-bra",
      description:
        "سوتین لوکس فرانسوی توردوزی شده با فنر نگهدارنده قوی جهت فرم‌دهی کاملا طبیعی و مقتدرانه به سینه‌ها. پارچه‌ای ابریشمی بسیار لطیف با قلاب‌های باکیفیت ضدحساسیت فلزی.",
      categoryId: subcategoriesMap["lace-bras"],
      basePrice: 310000,
      published: true,
      featured: true,
      variants: JSON.stringify([
        {
          color: "rose",
          colorName: "صورتی ملایم",
          images: [
            "/images/bra-luxury.jpg",
            "/images/set-lace.jpg",
            "/images/sleepwear-satin.jpg",
          ],
          sizes: [
            {
              size: "75B",
              stock: 10,
              sku: "BRA-RSG-ROSE-75B",
              priceOverride: null,
            },
            {
              size: "80B",
              stock: 15,
              sku: "BRA-RSG-ROSE-80B",
              priceOverride: null,
            },
            {
              size: "85B",
              stock: 5,
              sku: "BRA-RSG-ROSE-85B",
              priceOverride: null,
            },
          ],
        },
        {
          color: "black",
          colorName: "مشکی کلاسیک",
          images: [
            "/images/set-lace.jpg",
            "/images/bra-luxury.jpg",
            "/images/sleepwear-satin.jpg",
          ],
          sizes: [
            {
              size: "75B",
              stock: 12,
              sku: "BRA-RSG-BLK-75B",
              priceOverride: null,
            },
            {
              size: "80B",
              stock: 10,
              sku: "BRA-RSG-BLK-80B",
              priceOverride: null,
            },
            {
              size: "85B",
              stock: 8,
              sku: "BRA-RSG-BLK-85B",
              priceOverride: null,
            },
          ],
        },
        {
          color: "cream",
          colorName: "کرم صدفی",
          images: [
            "/images/sleepwear-satin.jpg",
            "/images/set-lace.jpg",
            "/images/bra-luxury.jpg",
          ],
          sizes: [
            {
              size: "75B",
              stock: 8,
              sku: "BRA-RSG-CRM-75B",
              priceOverride: null,
            },
            {
              size: "80B",
              stock: 12,
              sku: "BRA-RSG-CRM-80B",
              priceOverride: null,
            },
            {
              size: "85B",
              stock: 10,
              sku: "BRA-RSG-CRM-85B",
              priceOverride: null,
            },
          ],
        },
      ]),
      faq: JSON.stringify([
        {
          question: "آیا بندها قابل تعویض هستند؟",
          answer: "خیر، بندهای شانه ثابت و قابل تنظیم هستند.",
        },
      ]),
    },
    {
      title: "سوتین جک‌دار اسفنجی جادویی مدل دیانا",
      slug: "diana-magic-pushup-padded-bra",
      description:
        "سوتین پددار با جک دوبل یکپارچه جهت لیفت عالی و برجسته‌سازی طبیعی قفسه سینه. ایده‌آل برای مجالس و استفاده زیر لباس‌های مجلسی یقه باز.",
      // پددار was a legacy subcategory; per the hierarchy it belongs to سوتین.
      categoryId: categoriesMap["bras"],
      basePrice: 240000,
      published: true,
      featured: false,
      variants: JSON.stringify([
        {
          color: "rose",
          colorName: "صورتی ملایم",
          images: [
            "/images/bra-luxury.jpg",
            "/images/set-lace.jpg",
            "/images/sleepwear-satin.jpg",
          ],
          sizes: [
            {
              size: "75B",
              stock: 10,
              sku: "BRA-DIA-ROSE-75B",
              priceOverride: null,
            },
            {
              size: "80B",
              stock: 12,
              sku: "BRA-DIA-ROSE-80B",
              priceOverride: null,
            },
            {
              size: "85B",
              stock: 6,
              sku: "BRA-DIA-ROSE-85B",
              priceOverride: null,
            },
          ],
        },
        {
          color: "black",
          colorName: "مشکی کلاسیک",
          images: [
            "/images/set-lace.jpg",
            "/images/bra-luxury.jpg",
            "/images/sleepwear-satin.jpg",
          ],
          sizes: [
            {
              size: "75B",
              stock: 12,
              sku: "BRA-DIA-BLK-75B",
              priceOverride: null,
            },
            {
              size: "80B",
              stock: 10,
              sku: "BRA-DIA-BLK-80B",
              priceOverride: null,
            },
            {
              size: "85B",
              stock: 8,
              sku: "BRA-DIA-BLK-85B",
              priceOverride: null,
            },
          ],
        },
        {
          color: "cream",
          colorName: "کرم صدفی",
          images: [
            "/images/sleepwear-satin.jpg",
            "/images/set-lace.jpg",
            "/images/bra-luxury.jpg",
          ],
          sizes: [
            {
              size: "75B",
              stock: 8,
              sku: "BRA-DIA-CRM-75B",
              priceOverride: null,
            },
            {
              size: "80B",
              stock: 14,
              sku: "BRA-DIA-CRM-80B",
              priceOverride: null,
            },
            {
              size: "85B",
              stock: 10,
              sku: "BRA-DIA-CRM-85B",
              priceOverride: null,
            },
          ],
        },
      ]),
      faq: JSON.stringify([
        {
          question: "آیا جک آن قابل جدا شدن است؟",
          answer:
            "خیر، پد جک جادویی این مدل به صورت تزریقی و یکپارچه در کاپ قرار دارد.",
        },
      ]),
    },

    // === CATEGORY 4: SLEEPWEAR / LINGERIE (لباس خواب) ===
    {
      title: "لباس خواب ساتن ابریشمی توردوز مدل مینیاتور",
      slug: "miniature-silk-satin-lace-nightwear",
      description:
        "پیراهن خواب کوتاه ابریشمی با یقه هفتی عمیق و حاشیه‌دوزی‌های توری ظریف فرانسوی. با براقیت بسیار لوکس و الیاف بیوزن که تجربه خوابی آرامش‌بخش را تقدیم شما می‌کند.",
      categoryId: subcategoriesMap["satin-sleepwear"],
      basePrice: 450000,
      published: true,
      featured: true,
      variants: JSON.stringify([
        {
          color: "rose",
          colorName: "صورتی ملایم",
          images: [
            "/images/bra-luxury.jpg",
            "/images/set-lace.jpg",
            "/images/sleepwear-satin.jpg",
          ],
          sizes: [
            { size: "S", stock: 8, sku: "SLP-MIN-ROSE-S", priceOverride: null },
            {
              size: "M",
              stock: 12,
              sku: "SLP-MIN-ROSE-M",
              priceOverride: null,
            },
            {
              size: "L",
              stock: 10,
              sku: "SLP-MIN-ROSE-L",
              priceOverride: null,
            },
          ],
        },
        {
          color: "black",
          colorName: "مشکی کلاسیک",
          images: [
            "/images/set-lace.jpg",
            "/images/bra-luxury.jpg",
            "/images/sleepwear-satin.jpg",
          ],
          sizes: [
            { size: "S", stock: 10, sku: "SLP-MIN-BLK-S", priceOverride: null },
            { size: "M", stock: 15, sku: "SLP-MIN-BLK-M", priceOverride: null },
            { size: "L", stock: 12, sku: "SLP-MIN-BLK-L", priceOverride: null },
          ],
        },
        {
          color: "blue",
          colorName: "آبی",
          images: [
            "/images/set-lace.jpg",
            "/images/bra-luxury.jpg",
            "/images/sleepwear-satin.jpg",
          ],
          sizes: [
            { size: "S", stock: 10, sku: "SLP-MIN-BLK-S", priceOverride: null },
            { size: "M", stock: 15, sku: "SLP-MIN-BLK-M", priceOverride: null },
            { size: "L", stock: 12, sku: "SLP-MIN-BLK-L", priceOverride: null },
          ],
        },
        {
          color: "cream",
          colorName: "کرم صدفی",
          images: [
            "/images/sleepwear-satin.jpg",
            "/images/set-lace.jpg",
            "/images/bra-luxury.jpg",
          ],
          sizes: [
            { size: "S", stock: 5, sku: "SLP-MIN-CRM-S", priceOverride: null },
            { size: "M", stock: 10, sku: "SLP-MIN-CRM-M", priceOverride: null },
            { size: "L", stock: 8, sku: "SLP-MIN-CRM-L", priceOverride: null },
          ],
        },
      ]),
      faq: JSON.stringify([
        {
          question: "قد لباس چقدر است؟",
          answer: "قد این پیراهن خواب تا بالای زانو است.",
        },
      ]),
    },
    {
      title: "روبدوشامبر حریر لوکس خواب طرح بهار",
      slug: "bahar-luxury-chiffon-bath-robe",
      description:
        "روبدوشامبر بلند آستین‌دار دوخته شده از بهترین حریر شیشه‌ای فرانسوی با بند کمر ابریشمی مجزا. ارائه‌دهنده تن‌خوری رویایی، لطیف، و به شدت چشم‌نواز.",
      categoryId: subcategoriesMap["robes"],
      basePrice: 590000,
      published: true,
      featured: false,
      variants: JSON.stringify([
        {
          color: "rose",
          colorName: "صورتی ملایم",
          images: [
            "/images/bra-luxury.jpg",
            "/images/set-lace.jpg",
            "/images/sleepwear-satin.jpg",
          ],
          sizes: [
            { size: "S", stock: 5, sku: "ROB-BAH-ROSE-S", priceOverride: null },
            { size: "M", stock: 8, sku: "ROB-BAH-ROSE-M", priceOverride: null },
            {
              size: "L",
              stock: 10,
              sku: "ROB-BAH-ROSE-L",
              priceOverride: null,
            },
          ],
        },
        {
          color: "black",
          colorName: "مشکی کلاسیک",
          images: [
            "/images/set-lace.jpg",
            "/images/bra-luxury.jpg",
            "/images/sleepwear-satin.jpg",
          ],
          sizes: [
            { size: "S", stock: 8, sku: "ROB-BAH-BLK-S", priceOverride: null },
            { size: "M", stock: 10, sku: "ROB-BAH-BLK-M", priceOverride: null },
            { size: "L", stock: 12, sku: "ROB-BAH-BLK-L", priceOverride: null },
          ],
        },
        {
          color: "cream",
          colorName: "کرم صدفی",
          images: [
            "/images/sleepwear-satin.jpg",
            "/images/set-lace.jpg",
            "/images/bra-luxury.jpg",
          ],
          sizes: [
            { size: "S", stock: 6, sku: "ROB-BAH-CRM-S", priceOverride: null },
            { size: "M", stock: 12, sku: "ROB-BAH-CRM-M", priceOverride: null },
            { size: "L", stock: 10, sku: "ROB-BAH-CRM-L", priceOverride: null },
          ],
        },
      ]),
      faq: JSON.stringify([
        {
          question: "آیا بدن‌نما است؟",
          answer: "بله، حریر شیشه‌ای این مدل بدن‌نمای بسیار لطیفی دارد.",
        },
      ]),
    },
  ];

  for (const product of productsData) {
    const variants = parseProductVariants(product.variants);
    const stock = calculateProductStock(variants);
    await prisma.$transaction(async (tx) => {
      const created = await tx.product.create({
        data: {
          ...product,
          variants: JSON.stringify(variants),
          stock,
        },
      });
      await recordInventoryChange(tx, {
        productId: created.id,
        productTitle: created.title,
        previousQuantity: 0,
        newQuantity: stock,
        reason: "ایجاد محصول و ثبت موجودی اولیه",
        source: INVENTORY_LOG_SOURCES.productCreated,
        actorId: adminUser.id,
        recordUnchanged: true,
      });
    });
  }

  console.log("Created Products.");

  // 5. Create Articles
  const articlesData = [
    // Bras Category (2 articles)
    {
      title: "راهنمای جامع اندازه گیری و انتخاب سایز سوتین مناسب",
      slug: "ultimate-guide-to-bra-sizing",
      excerpt:
        "انتخاب سایز سوتین نامناسب علاوه بر ایجاد ظاهر ناخوشایند، سلامت فیزیکی شما را به خطر می‌اندازد. در این مقاله به صورت گام به گام و علمی روش صحیح اندازه گیری بند سینه و کاپ را آموزش می‌دهیم.",
      content: `<h2>چرا انتخاب سایز سوتین مناسب حیاتی است؟</h2>
<p>مطالعات نشان می‌دهند که بیش از ۸۰ درصد از زنان در سراسر جهان از سوتین‌های با سایز اشتباه استفاده می‌کنند. این اشتباه فقط به راحتی ربطی ندارد، بلکه می‌تواند باعث دردهای مزمن در ناحیه کتف، شانه، گردن و کمر شود. انتخاب سوتینی با سایز دقیق، سینه‌ها را بالا نگه داشته و فشار را از روی عضلات گردن و ستون فقرات برمی‌دارد.</p>

<h3>جدول محتویات</h3>
<ul>
  <li><a href="#step1">مرحله اول: اندازه گیری دور زیر سینه (Band Size)</a></li>
  <li><a href="#step2">مرحله دوم: اندازه گیری دور برجسته‌ترین بخش سینه (Cup Size)</a></li>
  <li><a href="#step3">مرحله سوم: محاسبه تفاوت و به دست آوردن کاپ سوتین</a></li>
  <li><a href="#tips">نکات کلیدی در هنگام پرو سوتین جدید</a></li>
</ul>

<h3 id="step1">مرحله اول: اندازه گیری دور زیر سینه (بند سوتین)</h3>
<p>یک متر نواری بردارید و آن را درست زیر سینه خود، جایی که بند سوتین قرار می‌گیرد، به دور بدن بپیچید. متر باید کاملاً صاف و مماس با پوست باشد اما خیلی سفت کشیده نشود. نفس خود را بیرون بدهید و عدد را به سانتی‌متر یادداشت کنید. در سایزبندی استاندارد ایرانی و اروپایی، این اندازه معمولاً مضربی از ۵ است (مثل ۷۰، ۷۵، ۸۰، ۸۵).</p>

<h3 id="step2">مرحله دوم: اندازه گیری دور برجسته‌ترین بخش سینه</h3>
<p>متر را در موازی با زمین دور بدن بچرخانید و آن را روی برجسته‌ترین قسمت سینه قرار دهید. مطمئن شوید متر کج نشده و فشاری به سینه وارد نمی‌کند. عدد به دست آمده به سانتی‌متر را یادداشت کنید.</p>

<h3 id="step3">مرحله سوم: محاسبه کاپ سوتین (A, B, C, D)</h3>
<p>تفاوت بین اندازه دور برجسته و زیر سینه, سایز کاپ شما را مشخص می‌کند. به طور کلی، تفاوت حدود ۱۲ تا ۱۴ سانتی‌متر به معنای کاپ A، تفاوت ۱۴ تا ۱۶ سانتی‌متر کاپ B، تفاوت ۱۶ تا ۱۸ سانتی‌متر کاپ C و تفاوت ۱۸ تا ۲۰ سانتی‌متر کاپ D است.</p>

<h3 id="tips">نکات طلایی خرید سوتین</h3>
<p>وقتی یک سوتین نو می‌پوشید، همیشه آن را روی گشادترین قزن ببندید تا به مرور زمان که کش آمد، بتوانید آن را تنگ‌تر کنید. بندهای شانه نباید روی پوست شما خط بیندازند؛ بیشتر وزن سینه باید توسط بند پشتی (زیر سینه) تحمل شود، نه بندهای روی شانه.</p>`,
      featuredImage: "/images/bra-luxury.jpg",
      categoryId: categoriesMap["bras"],
      metaTitle:
        "راهنمای جامع اندازه‌گیری سایز سوتین استاندارد | لباس‌زیرزنانه",
      metaDescription:
        "چگونه سایز سوتین دقیق خود را پیدا کنیم؟ راهنمای گام به گام اندازه گیری دور سینه و کاپ به زبان ساده همراه با جدول سایز استاندارد.",
      canonicalUrl:
        "https://lebaszirzanane.ir/blog/ultimate-guide-to-bra-sizing",
      indexStatus: true,
      publishStatus: "Published",
    },
    {
      title: "تفاوت سوتین فنردار و بدون فنر: کدام یک برای شما مناسب‌تر است؟",
      slug: "underwired-vs-wireless-bras",
      excerpt:
        "انتخاب بین سوتین‌های فنردار و بدون فنر همیشه چالش‌برانگیز بوده است. در این مقاله به بررسی مزایا، معایب و کاربرد هر کدام می‌پردازیم تا بهترین انتخاب را برای استایل و راحتی خود داشته باشید.",
      content: `<h2>مقدمه</h2>
<p>هر زنی در کمد لباس خود به انواع مختلفی از سوتین‌ها نیاز دارد. دو دسته بندی اصلی سوتین‌ها شامل مدل‌های فنردار (Underwired) و بدون فنر (Wireless یا Soft Cup) هستند. هر کدام از این مدل‌ها برای شرایط خاصی طراحی شده‌اند و ویژگی‌های منحصر به فردی دارند.</p>

<h3>جدول محتویات</h3>
<ul>
  <li><a href="#underwired">سوتین فنردار چیست و چه مزایایی دارد؟</a></li>
  <li><a href="#wireless">سوتین بدون فنر چیست و چه مزایایی دارد؟</a></li>
  <li><a href="#comparison">جدول مقایسه جامع بر اساس کاربرد</a></li>
  <li><a href="#verdict">نتیجه‌گیری نهایی</a></li>
</ul>

<h3 id="underwired">سوتین فنردار: پادشاه فرم‌دهی و لیفت</h3>
<p>سوتین‌های فنردار دارای یک نیم‌دایره فلزی یا پلاستیکی سخت در زیر کاپ‌ها هستند. وظیفه اصلی این فنر، تقسیم وزن سینه‌ها و توزیع آن در سراسر بند سوتین است. این ویژگی باعث لیفت عالی، فرم‌دهی گرد و مجزا نشان دادن سینه‌ها می‌شود. سوتین‌های فنردار گزینه‌ای فوق‌العاده برای لباس‌های مجلسی و سینه‌های بزرگ هستند.</p>

<h3 id="wireless">سوتین بدون فنر: اوج راحتی و آزادی</h3>
<p>سوتین‌های بدون فنر فاقد هرگونه ساختار سخت فلزی هستند و کاملاً از پارچه‌های منعطف و کشسان دوخته می‌شوند. این مدل‌ها راحتی بی‌نظیری را ارائه می‌دهند و هیچ فشاری به قفسه سینه وارد نمی‌کنند. برای استفاده روزمره، محیط کار، زمان خواب و استراحت در خانه، سوتین‌های بدون فنر بهترین انتخاب هستند.</p>

<h3 id="comparison">کدام را انتخاب کنیم؟</h3>
<p>اگر به دنبال فرم‌دهی شیک در مجالس هستید، قطعاً مدل‌های فنردار پیشنهاد می‌شود. اما اگر اولویت اول شما سلامتی، راحتی و استفاده طولانی‌مدت روزمره است، بدون تردید مدل‌های نخی بدون فنر را انتخاب کنید. برندهایی مثل SKIMS امروزه مدل‌های بدون فنر با تکنولوژی جدید تولید می‌کنند که فرم‌دهی بسیار خوبی نیز دارند.</p>`,
      featuredImage: "/images/bra-luxury.jpg",
      categoryId: categoriesMap["bras"],
      metaTitle:
        "سوتین فنردار بخریم یا بدون فنر؟ مقایسه و راهنما | لباس‌زیرزنانه",
      metaDescription:
        "بررسی تفاوت‌ها، مزایا و معایب سوتین‌های فنردار و بدون فنر. کدام مدل برای سلامت سینه و راحتی روزمره بهتر است؟",
      canonicalUrl:
        "https://lebaszirzanane.ir/blog/underwired-vs-wireless-bras",
      indexStatus: true,
      publishStatus: "Published",
    },

    // Panties Category (2 articles)
    {
      title: "بهترین الیاف برای شورت زنانه: چرا پنبه پادشاه بی‌رقیب است؟",
      slug: "best-fabrics-for-womens-panties-cotton",
      excerpt:
        "جنس شورت زنانه ارتباط مستقیمی با بهداشت و سلامت دستگاه تناسلی بانوان دارد. در این مقاله به اهمیت الیاف پنبه و مقایسه آن با پارچه‌های مصنوعی می‌پردازیم.",
      content: `<h2>سلامت و بهداشت لباس زیر</h2>
<p>پزشکان متخصص زنان همواره تاکید دارند که انتخاب نادرست لباس زیر می‌تواند عامل اصلی بسیاری از عفونت‌های قارچی و پوستی مکرر در زنان باشد. شورت‌ها به دلیل تماس مستقیم و مداوم با حساس‌ترین نقاط بدن، باید از پارچه‌هایی دوخته شوند که اجازه گردش آزادانه هوا را بدهند و رطوبت را به خود جذب کنند.</p>

<h3>جدول محتویات</h3>
<ul>
  <li><a href="#cotton">چرا پنبه بهترین پارچه برای شورت است؟</a></li>
  <li><a href="#synthetic">خطرات پارچه‌های نایلونی و مصنوعی</a></li>
  <li><a href="#daily-care">نکات مهم بهداشتی در استفاده روزانه</a></li>
</ul>

<h3 id="cotton">چرا پنبه (نخی) بهترین گزینه است؟</h3>
<p>پنبه یا کتان یک فیبر طبیعی است که رطوبت را به سرعت جذب کرده و آن را تبخیر می‌کند. این امر باعث می‌شود که محیط واژن خشک و خنک بماند و از رشد باکتری‌ها و قارچ‌ها که عاشق گرما و رطوبت هستند، جلوگیری شود. شورت‌های نخی همچنین بسیار نرم بوده و از اصطکاک و ساییدگی روی پوست جلوگیری می‌کنند.</p>

<h3 id="synthetic">مضرات الیاف پلی‌استر و پلاستیکی</h3>
<p>الیاف مصنوعی مانند پلی‌استر، نایلون و اکریلیک، رطوبت را در خود حبس می‌کنند و مانع از گردش هوا می‌شوند. این امر یک اثر گلخانه‌ای کوچک در لباس زیر ایجاد می‌کند که مستعدترین محیط برای عفونت و ایجاد بوی نامطبوع است. مدل‌های فانتزی پلاستیکی فقط باید برای ساعات محدود استفاده شوند، نه به عنوان شورت روزمره.</p>`,
      featuredImage: "/images/HeroImg.jpg",
      categoryId: categoriesMap["panties"],
      metaTitle: "چرا باید شورت نخی پنبه‌ای بپوشیم؟ مزایا و نکات بهداشتی",
      metaDescription:
        "توصیه پزشکان زنان درباره انتخاب جنس لباس زیر. چرا شورت‌های ۱۰۰٪ پنبه بهترین انتخاب برای بهداشت شخصی و پیشگیری از عفونت هستند؟",
      canonicalUrl:
        "https://lebaszirzanane.ir/blog/best-fabrics-for-womens-panties-cotton",
      indexStatus: true,
      publishStatus: "Published",
    },
    {
      title: "راهنمای شستشو و نگهداری از شورت‌های توری و فانتزی ظریف",
      slug: "how-to-wash-delicate-lace-panties",
      excerpt:
        "شورت‌های فانتزی، گیپور و توری به دلیل ظرافت بالا در شستشوهای نامناسب ماشین لباسشویی خیلی زود خراب می‌شوند. در این مطلب ترفندهای شستشوی دستی و ایمن را مرور می‌کنیم.",
      content: `<h2>مقدمه</h2>
<p>لباس‌های زیر فانتزی و توری سرمایه‌گذاری‌های زیبایی در استایل شخصی ما هستند، اما نگهداری از آن‌ها مهارت خاص خود را می‌طلبد. یک شستشوی اشتباه با ماشین لباسشویی می‌تواند تورهای ظریف را پاره کرده، کش‌ها را شل کند یا رنگ آن‌ها را تغییر دهد.</p>

<h3>جدول محتویات</h3>
<ul>
  <li><a href="#wash">شستشوی دستی: بهترین روش برای تورهای ظریف</a></li>
  <li><a href="#machine">اگر مجبور به استفاده از ماشین لباسشویی هستیم چه کنیم؟</a></li>
  <li><a href="#dry">روش صحیح خشک کردن لباس زیر لوکس</a></li>
</ul>

<h3 id="wash">شستشوی دستی گام به گام</h3>
<p>یک تشت کوچک را با آب ولرم (رو به سرد) پر کنید و یک قاشق چایخوری شوینده ملایم مایع (یا شامپوی بچه) در آن بریزید. لباس زیر را به مدت ۱۰ تا ۱۵ دقیقه در آن خیس کنید. سپس با ملایمت و بدون چنگ زدن یا چلاندن شدید، آن را ماساژ دهید. در نهایت با آب سرد آبکشی کنید.</p>

<h3 id="machine">استفاده ایمن از ماشین لباسشویی</h3>
<p>اگر وقت کافی برای شستشوی دستی ندارید، حتماً از کیسه‌های مخصوص شستشوی لباس زیر (کیسه توری) استفاده کنید. این کیسه‌ها مانع از گره خوردن بندها و گیر کردن قلاب‌ها به سایر لباس‌ها می‌شوند. تنظیمات ماشین را روی دور ملایم (Delicate) و دمای آب را روی ۳۰ درجه قرار دهید.</p>`,
      featuredImage: "/images/HeroImg.jpg",
      categoryId: categoriesMap["panties"],
      metaTitle: "روش صحیح شستن لباس زیر توری و ابریشمی | نگهداری لباس لوکس",
      metaDescription:
        "چگونه طول عمر شورت و سوتین‌های فانتزی را افزایش دهیم؟ راهنمای کامل شستشوی دستی و ماشینی بدون آسیب به بافت پارچه.",
      canonicalUrl:
        "https://lebaszirzanane.ir/blog/how-to-wash-delicate-lace-panties",
      indexStatus: true,
      publishStatus: "Published",
    },
  ];

  for (const art of articlesData) {
    await prisma.article.create({
      data: art,
    });
  }

  console.log("Created Articles.");

  // 6. Create Discount Codes
  const discountCodes = [
    {
      code: "WELCOME",
      type: "Percent",
      value: 10,
      startsAt: new Date(),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      usageLimit: 100,
      timesUsed: 0,
      isActive: true,
    },
    {
      code: "VIP50",
      type: "Fixed",
      value: 50000,
      startsAt: new Date(),
      expiresAt: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
      usageLimit: 50,
      timesUsed: 0,
      isActive: true,
    },
  ];

  for (const code of discountCodes) {
    await prisma.discountCode.create({
      data: code,
    });
  }

  console.log("Created Discount Codes.");

  // 7. Create Reviews (respects the one-review-per-user-per-product rule).
  // Add a third reviewer so the storefront demonstrates a realistic rating
  // distribution (5/4/3 stars on the first product).
  const vipUser = await prisma.user.create({
    data: {
      phone: "09365555555",
      role: "CUSTOMER",
      name: "مریم کریمی",
    },
  });

  const products = await prisma.product.findMany();
  if (products.length >= 2) {
    const [firstProduct, secondProduct] = products;

    await prisma.review.create({
      data: {
        userId: customerUser.id,
        productId: firstProduct.id,
        rating: 5,
        title: "عالی و باکیفیت",
        comment:
          "فوق‌العاده لطیف و خوش‌قواره است. بند پشتی پهنی داره و واقعا فشار رو از شونه‌ها برمی‌داره. ارزش خرید بالایی داره و حتماً رنگ دیگه‌اش رو هم سفارش میدم.",
        verifiedPurchase: true,
        moderationStatus: "Approved",
      },
    });

    await prisma.review.create({
      data: {
        userId: vipUser.id,
        productId: firstProduct.id,
        rating: 4,
        title: "دوخت تمیز",
        comment:
          "دوخت خیلی تمیزی داره. فقط کاپش برای من یکمی کوچیک بود که مرجوع کردم و سایز بزرگتر برداشتم. پشتیبانی بسیار بااخلاق و مودبانه مرجوعی رو انجام دادن.",
        verifiedPurchase: true,
        moderationStatus: "Approved",
      },
    });

    await prisma.review.create({
      data: {
        userId: adminUser.id,
        productId: firstProduct.id,
        rating: 3,
        comment:
          "کیفیت کلی خوبه ولی بسته‌بندی می‌تونست بهتر باشه. در کل راضی بودم.",
        moderationStatus: "Approved",
        reply:
          "ممنون از نظر صمیمانه‌تان؛ در بهبود بسته‌بندی حتماً دقت بیشتری خواهیم کرد.",
      },
    });

    await prisma.review.create({
      data: {
        userId: customerUser.id,
        productId: secondProduct.id,
        rating: 5,
        comment:
          "راحت‌ترین شورت نخی که تا حالا پوشیدم. پارچه‌اش نخی واقعیه و حساسیت ایجاد نکرد.",
        verifiedPurchase: true,
        moderationStatus: "Approved",
      },
    });

    await prisma.review.create({
      data: {
        userId: vipUser.id,
        productId: secondProduct.id,
        rating: 4,
        comment:
          "قیمتش نسبت به کیفیتش منصفانه‌ست. پیشنهاد می‌کنم حتماً امتحان کنید.",
        moderationStatus: "Approved",
      },
    });
  }

  console.log("Created Reviews.");
  console.log("Database Seeding Completed Successfully!");
}

main()
  .catch((e) => {
    console.error("Seeding Error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
