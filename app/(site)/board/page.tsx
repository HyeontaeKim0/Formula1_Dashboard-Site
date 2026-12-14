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
      <div className="flex justify-between items-center mb-8">
        <Link href="/board/write">글쓰기</Link>
        <LoginButton />
      </div>
      <div className="flex flex-col gap-4">
        <div>
          {posts?.map((post) => (
            <Link
              key={post.id}
              href={`/board/${post.id}`}
              className="flex flex-col border-b border-gray-200 py-4 px-2"
            >
              <div className="flex justify-between items-center">
                <span className="text-lg font-bold">{post.title}</span>
                <time dateTime={post.created_at}>
                  {new Date(post.created_at).toLocaleString("ko-KR", {
                    timeZone: "Asia/Seoul",
                  })}
                </time>
              </div>
              <div className="flex justify-end mt-2">
                <div className="flex items-center">
                  <span className="text-gray-500">
                    {post.profiles.nickname}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {posts.length === 0 && <p>아직 글이 없어요.</p>}
      </div>
    </div>
  );
}
