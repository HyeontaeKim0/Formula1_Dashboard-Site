"use client";
import type { NewsArticle } from "@/lib/api/newsApi/newsApi";
import Card from "./card";
import { useNewsTranslation } from "../translation/useTranslation";
import TranslateButton from "../translation/button/TranslationBtn";

export default function NewsGrid({ news }: { news: NewsArticle[] }) {
  const { texts, ...translation } = useNewsTranslation(
    news.map((article) => article.title),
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
        {news.map((article, index) => (
          <Card
            key={article.id}
            newsArticle={{ ...article, title: texts[index] }}
          />
        ))}
      </div>
    </div>
  );
}
