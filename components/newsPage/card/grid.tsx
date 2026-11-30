"use client";
import type { NewsArticle } from "@/lib/api/newsApi/newsApi";
import Card from "./card";
import { useNewsTranslation } from "../translation/useTranslation";
import TranslateButton from "../translation/button/TranslationBtn";
import { useState } from "react";

export default function NewsGrid({ news }: { news: NewsArticle[] }) {
  const PAGE_SIZE = 12;
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const visibleNews = news.slice(0, visibleCount);
  const { texts, ...translation } = useNewsTranslation(
    visibleNews.map((article) => article.title),
  );

  return (
    <div className="mx-auto mt-10 max-w-7xl px-4">
      <div className="mb-4 flex justify-end">
        <TranslateButton {...translation} />
      </div>
      <div
        lang={translation.status === "translated" ? "ko" : "en"}
        className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:grid-cols-4"
      >
        {visibleNews.map((article, index) => (
          <Card
            key={article.id}
            newsArticle={{ ...article, title: texts[index] }}
          />
        ))}
      </div>
      <div className="flex justify-center">
        {visibleCount < news.length && (
          <button
            onClick={() => setVisibleCount(visibleCount + PAGE_SIZE)}
            className="w-full h-10 bg-white border border-gray-200 text-black rounded-md mt-4 mb-4 mx-auto"
          >
            더 보기
          </button>
        )}
      </div>
    </div>
  );
}
