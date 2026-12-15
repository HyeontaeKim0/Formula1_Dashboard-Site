import type { Comment } from "@/lib/comments/buildCommentThreads";
import DeleteCommentButton from "./DeleteCommentButton";

// 서버 컴포넌트: 시각을 서버에서만 글자로 만들어, 서버와 브라우저의 표기가 어긋나지 않게 한다
export default function CommentItem({
  comment,
  userId,
}: {
  comment: Comment;
  userId: string | null;
}) {
  if (comment.deleted_at) {
    return <p className="text-muted">삭제된 댓글입니다.</p>;
  }

  return (
    <div className="flex flex-col gap-1">
      <p className="text-sm text-muted">
        {comment.profiles?.nickname} ·{" "}
        {new Date(comment.created_at).toLocaleString("ko-KR", {
          timeZone: "Asia/Seoul",
        })}
      </p>
      <p className="whitespace-pre-wrap break-words">{comment.content}</p>
      {userId === comment.author_id && (
        <div>
          <DeleteCommentButton commentId={comment.id} />
        </div>
      )}
    </div>
  );
}
