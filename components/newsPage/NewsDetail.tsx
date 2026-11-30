"use client";
import type { NewsArticle } from "@/lib/api/newsApi/newsApi";
import { useNewsTranslation } from "./translation/useTranslation";
import TranslateButton from "./translation/button/TranslationBtn";

export default function NewsDetail({
  article,
  publishedLabel,
}: {
  article: NewsArticle;
  publishedLabel: string;
}) {
  const { texts, ...translation } = useNewsTranslation([
    article.title,
    article.description,
  ]);
  const [title, description] = texts;
  const isTranslated = translation.status === "translated";

  return (
    <article className="mx-auto max-w-2xl px-4 py-8">
      <img src={article.media.thumbnail} alt="" className="w-full" />
      <div className="mt-4">
        <TranslateButton {...translation} />
      </div>
      <h1 lang={isTranslated ? "ko" : "en"} className="mt-4 text-2xl font-bold">
        {title}
      </h1>
      {isTranslated && (
        <p lang="en" className="mt-1 text-sm text-muted">
          {article.title}
        </p>
      )}
      <p className="mt-2 text-sm text-muted">
        {article.source} · {publishedLabel}
      </p>
      <p lang={isTranslated ? "ko" : "en"} className="mt-4">
        {description}
      </p>
      <a
        href={article.url}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-8 inline-block border border-asphalt px-4 py-2 font-semibold"
      >
        BBC 영문 원문 보기
      </a>
    </article>
  );
}
