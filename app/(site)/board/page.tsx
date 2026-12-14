import LoginButton from "@/components/boardPage/button/LoginButton";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

interface Post {
  id: number;
  title: string;
  created_at: string;
  profiles: { nickname: string };
}

export default async function BoardPage() {
  const { data: posts, error } = await createClient()
    .from("posts")
    .select("id, title, created_at, profiles(nickname)")
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .limit(20)
    .overrideTypes<Post[], { merge: false }>();

  if (error) throw error;

  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in">
      <LoginButton />
      <Link href="/board/write">글쓰기</Link>
      {posts.length === 0 && <p>아직 글이 없어요.</p>}
      <ul>
        {posts?.map((post) => (
          <li key={post.id}>
            <Link href={`/board/${post.id}`}>{post.title}</Link>
            <span className="text-gray-500">{post.profiles.nickname}</span>
            <time dateTime={post.created_at}>
              {new Date(post.created_at).toLocaleString("ko-KR", {
                timeZone: "Asia/Seoul",
              })}
            </time>
          </li>
        ))}
      </ul>
    </div>
  );
}
