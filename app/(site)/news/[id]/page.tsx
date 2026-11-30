import { notFound } from "next/navigation";
import { getNews } from "@/lib/api/newsApi/newsApi";
import NewsDetail from "@/components/newsPage/NewsDetail";
export default async function NewsDetailPage({
  params,
}: {
  params: { id: string };
}) {
  if (process.env.NODE_ENV === "production") notFound();
  const news = await getNews();
  const article = news.find((item) => item.id === params.id);
  if (!article) notFound();

  return <NewsDetail article={article} />;
}
