export interface Comment {
  id: number;
  parent_id: number | null; // null이면 1단 댓글
  author_id: string;
  content: string;
  created_at: string;
  deleted_at: string | null;
  profiles: { nickname: string } | null;
}

export interface CommentThread extends Comment {
  replies: Comment[];
}

// comments는 오래된 것부터 정렬돼서 들어온다.
//
// 1. parent_id가 null인 것은 1단 댓글, 나머지는 부모의 replies에 넣는다
// 2. 순서는 들어온 순서를 그대로 둔다
// 3. 삭제한 대댓글은 뺀다
// 4. 삭제한 1단 댓글은, 남은 대댓글이 있으면 남기고 없으면 뺀다
export function buildCommentThreads(comments: Comment[]): CommentThread[] {
  const threads: CommentThread[] = comments
    .filter((c) => c.parent_id === null)
    .map((c) => ({ ...c, replies: [] }));

  // 대댓글 넣기 -> 대댓글 넣을 때 부모의 replies에 넣는다
  for (const comment of comments) {
    if (comment.parent_id) {
      const parent = threads.find((t) => t.id === comment.parent_id);
      if (parent) {
        parent.replies.push(comment);
      }
    }
  }
  // 삭제한 댓글 빼기
  for (const thread of threads) {
    thread.replies = thread.replies.filter((r) => !r.deleted_at);
  }

  return threads.filter((t) => !t.deleted_at || t.replies.length > 0);
}
