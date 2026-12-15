import type { CommentThread } from "@/lib/comments/buildCommentThreads";
import CommentForm from "./CommentForm";
import CommentItem from "./CommentItem";
import ReplyToggle from "./ReplyToggle";

export default function CommentSection({
  postId,
  threads,
  userId,
}: {
  postId: number;
  threads: CommentThread[];
  userId: string | null; // 로그인 안 했으면 null
}) {
  return (
    <section className="mt-10 flex flex-col gap-4">
      <h2 className="text-lg font-bold">댓글</h2>

      {threads.map((thread) => (
        <div key={thread.id} className="border-b border-rule pb-4">
          <CommentItem comment={thread} userId={userId} />
          {userId && !thread.deleted_at && (
            <ReplyToggle postId={postId} parentId={thread.id} />
          )}
          {thread.replies.map((reply) => (
            <div key={reply.id} className="ml-6 mt-3">
              <CommentItem comment={reply} userId={userId} />
            </div>
          ))}
        </div>
      ))}

      {userId ? (
        <CommentForm postId={postId} />
      ) : (
        <p className="text-sm text-muted">댓글을 쓰려면 로그인해 주세요.</p>
      )}
    </section>
  );
}
