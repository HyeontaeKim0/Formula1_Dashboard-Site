import Link from "next/link";
import { NewsArticle } from "@/lib/api/newsApi/newsApi";
export default function Card({ newsArticle }: { newsArticle: NewsArticle }) {
  return (
    <Link
      href={`/news/${newsArticle.id}`}
      className="border border-gray-200 rounded-lg overflow-hidden"
    >
      <div className="w-full h-48 object-cover bg-gray-200 flex items-center justify-center">
        <img
          src={newsArticle.media.thumbnail}
          alt={newsArticle.title}
          className="w-full h-full object-cover"
          loading="lazy"
        />
      </div>
      <div className="p-4">
        <h2>
          <div className="mt-2 text-xs text-muted">
            <div className="font-bold text-lg">{newsArticle.title}</div>
          </div>
        </h2>
        <div>
          <div className="text-xs text-muted mt-5">
            {newsArticle.source} · {newsArticle.publishedLabel}
          </div>
        </div>
      </div>
    </Link>
  );
}
