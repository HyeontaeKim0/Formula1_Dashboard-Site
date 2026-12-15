import { createClient } from "@/lib/supabase/server";
import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

import BoardDetailClient from "@/components/boardPage/boardDetailClient/BoardDetailClient";
import LikeButton from "@/components/boardPage/button/LikeButton";
import CommentSection from "@/components/boardPage/comment/CommentSection";
import DeleteButton from "@/components/boardPage/button/DeleteButton";
import PostEditor from "@/components/boardPage/postEditor/PostEditor";
import {
  buildCommentThreads,
  type Comment,
} from "@/lib/comments/buildCommentThreads";

export default async function BoardDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const { id } = params;
  const supabase = createClient();
  const { data: post } = await supabase
    .from("posts")
    .select("*, profiles!author_id(nickname)")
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

  // 좋아요 개수와, 내가 이미 눌렀는지
  const { count: likeCount } = await supabase
    .from("post_likes")
    .select("*", { count: "exact", head: true })
    .eq("post_id", id);
  const { data: myLike } = user
    ? await supabase
        .from("post_likes")
        .select("post_id")
        .eq("post_id", id)
        .eq("user_id", user.id)
        .maybeSingle()
    : { data: null };

  const { data: comments, error: commentsError } = await supabase
    .from("comments")
    .select(
      "id, parent_id, author_id, content, created_at, deleted_at, profiles(nickname)",
    )
    .eq("post_id", id)
    .order("created_at")
    .overrideTypes<Comment[], { merge: false }>();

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
        <LikeButton
          postId={post.id}
          initialLiked={!!myLike}
          initialCount={likeCount ?? 0}
          isLoggedIn={!!user}
        />
        {commentsError ? (
          <p className="mt-10 text-sm text-red-600">댓글을 불러오지 못했어요.</p>
        ) : (
          <CommentSection
            postId={post.id}
            threads={buildCommentThreads(comments ?? [])}
            userId={user?.id ?? null}
          />
        )}
      </div>
    </div>
  );
}
