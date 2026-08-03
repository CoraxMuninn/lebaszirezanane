import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { Prisma } from "@/generated/prisma/client";
import Image from "next/image";

type FeaturedArticle = Prisma.ArticleGetPayload<{ include: { category: true } }>;

interface BlogSectionProps {
  articles: FeaturedArticle[];
}

/** Editorial / featured articles grid. */
export default function BlogSection({ articles }: BlogSectionProps) {
  return (
    <section
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full text-right"
      dir="rtl"
    >
      <div className="text-center mb-10">
        <span className="text-xs text-[#D9A8A0] tracking-widest font-bold uppercase block">
          THE EDITORIAL
        </span>
        <h2 className="text-2xl font-light text-[#1A1A1A] font-serif">
          مجله مد و مقالات خواندنی
        </h2>
        <div className="w-12 h-[1px] bg-[#D9A8A0] mx-auto mt-2"></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {articles.map((art) => (
          <Link
            key={art.id}
            href={`/blog/${art.slug}`}
            className="group flex flex-col space-y-4 cursor-pointer"
          >
            <div className="h-60 bg-gray-100 overflow-hidden rounded-[20px] border border-[#ECE7E3]/20 shadow-sm relative">
              <Image
                src={art.featuredImage}
                alt={art.title}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-105"
              />
            </div>
            <div className="flex flex-col space-y-2">
              <span className="text-[10px] text-[#D9A8A0] font-bold uppercase">
                {art.category?.name || "مجله مد"}
              </span>
              <h3 className="font-medium text-md text-[#1A1A1A] leading-snug group-hover:text-[#D9A8A0] transition-colors truncate">
                {art.title}
              </h3>
              <p className="text-xs text-[#6F6F6F] line-clamp-3 font-light leading-relaxed text-justify">
                {art.excerpt}
              </p>
              <span className="text-xs text-[#1A1A1A] font-semibold flex items-center gap-1 mt-1 group-hover:text-[#D9A8A0] transition-colors">
                مطالعه مقاله کامل
                <ArrowLeft
                  size={12}
                  className="group-hover:translate-x-[-4px] transition-transform duration-300"
                />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
