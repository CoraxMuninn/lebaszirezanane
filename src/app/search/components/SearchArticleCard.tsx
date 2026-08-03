import Image from "next/image";
import Link from "next/link";
import type { SearchResultArticle } from "@/lib/types";

interface SearchArticleCardProps {
  article: SearchResultArticle;
}

/**
 * Article card for the full search results grid, styled after the blog
 * listing cards (16:10 cover, accent category label, serif-free compact
 * typography) so both editorial surfaces feel like one system.
 */
export default function SearchArticleCard({ article }: SearchArticleCardProps) {
  return (
    <Link
      href={`/blog/${article.slug}`}
      className="group flex flex-col border border-[#ECE7E3]/60 bg-white p-3.5 sharp-corners transition-[border-color,box-shadow] hover:border-[#D9A8A0]/60 hover:shadow-md"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-gray-100 sharp-corners">
        <Image
          src={article.image}
          alt={article.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-105"
        />
      </div>

      <div className="flex flex-1 flex-col gap-2 pt-4">
        <span className="text-[10px] font-semibold tracking-wider uppercase text-[#D9A8A0]">
          {article.categoryName}
        </span>
        <h3 className="line-clamp-2 text-sm font-medium leading-snug text-[#1A1A1A] transition-colors group-hover:text-[#B97970]">
          {article.title}
        </h3>
        <p className="line-clamp-3 text-xs leading-relaxed text-[#6F6F6F] font-light">
          {article.excerpt}
        </p>
        <span className="mt-auto pt-3 border-t border-gray-50 text-xs font-semibold text-[#1A1A1A] transition-colors group-hover:text-[#D9A8A0]">
          مطالعه مقاله
        </span>
      </div>
    </Link>
  );
}
