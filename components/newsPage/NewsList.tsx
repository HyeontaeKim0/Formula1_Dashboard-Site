import { getNews } from "@/lib/api/newsApi/newsApi";
import NotFound from "@/components/common/notFound/NotFound";
import NewsGrid from "./card/grid";
export default async function NewsList() {
  const news = await getNews();

  if (news.length === 0) {
    return <NotFound text="뉴스가 없습니다." type="notFound" />;
  }

  return (
    <div>
      <NewsGrid news={news} />
    </div>
  );
}
