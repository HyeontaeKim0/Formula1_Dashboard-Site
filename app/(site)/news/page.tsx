import NewsList from "@/components/newsPage/NewsList";
import { notFound } from "next/navigation";
export default function NewsPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <NewsList />;
}
