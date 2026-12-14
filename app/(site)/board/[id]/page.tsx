import { createClient } from "@/lib/supabase/server";
import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

import BoardDetailClient from "@/components/boardPage/boardDetailClient/BoardDetailClient";
import DeleteButton from "@/components/boardPage/button/DeleteButton";
import PostEditor from "@/components/boardPage/postEditor/PostEditor";
export default async function BoardDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const { id } = params;
  const supabase = createClient();
  const { data: post } = await supabase
    .from("posts")
    .select("*, profiles(nickname)")
    .eq("id", id)
    .is("deleted_at", null)
    .single();
  if (!post) {
    redirect("/board");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const isOwner = user?.id === post.author_id;

  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in">
      {/* 뒤로 가기 */}
      <div className="flex flex-col gap-2  ">
        <Link href="/board" className="text-black flex items-center gap-2">
          <ArrowLeftIcon className="w-4 h-4" />
          <span className="text-sm">목록으로</span>
        </Link>
        <PostEditor post={post} isOwner={isOwner}>
          <BoardDetailClient post={post} />
        </PostEditor>
      </div>
    </div>
  );
}
