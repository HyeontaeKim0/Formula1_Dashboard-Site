import { getNews } from "@/lib/api/newsApi/newsApi";
import NewsGrid from "./card/grid";
export default async function NewsList() {
  const news = await getNews();

  return <NewsGrid news={news} />;
}
