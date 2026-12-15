import WriteButton from "@/components/boardPage/button/WriteButton";

import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

interface Post {
  id: number;
  title: string;
  created_at: string;
  profiles: { nickname: string };
  post_likes: { count: number }[]; // 세어 온 값은 [{ count: 3 }] 모양이다
  comments: { count: number }[];
}

export default async function BoardPage() {
  const { data: posts, error } = await createClient()
    .from("posts")
    .select(
      "id, title, created_at, profiles!author_id(nickname), post_likes(count), comments(count)",
    )
    .is("deleted_at", null)
    .filter("comments.deleted_at", "is", null) // 삭제한 댓글은 세지 않는다
    .order("created_at", { ascending: false })
    .limit(20)
    .overrideTypes<Post[], { merge: false }>();

  if (error) throw error;

  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in">
      <div className="flex justify-between items-center mb-8">
        <WriteButton />
      </div>
      <div className="flex flex-col gap-4">
        <div>
          {posts?.map((post) => (
            <Link
              key={post.id}
              href={`/board/${post.id}`}
              className="flex flex-col border-b border-gray-200 py-4 px-2"
            >
              <div className="flex flex-col">
                <span className="text-lg font-bold">{post.title}</span>
                <div>
                  <div className="flex items-center">
                    <span className="text-gray-500">
                      {post.profiles.nickname}
                    </span>
                  </div>
                  <time dateTime={post.created_at}>
                    {new Date(post.created_at).toLocaleString("ko-KR", {
                      timeZone: "Asia/Seoul",
                    })}
                  </time>
                  <p className="text-sm text-gray-500 mt-5">
                    ♥ {post.post_likes[0]?.count ?? 0} · 댓글{" "}
                    {post.comments[0]?.count ?? 0}
                  </p>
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
