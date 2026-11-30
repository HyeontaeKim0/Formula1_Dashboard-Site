import NotFound from "@/components/common/notFound/NotFound";

export default function NewsPageLoading() {
  return (
    <div className="py-4">
      <NotFound text="뉴스를 불러오는 중..." type="loading" />
    </div>
  );
}
