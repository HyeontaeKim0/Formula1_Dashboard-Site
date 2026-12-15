"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function DeleteCommentButton({
  commentId,
}: {
  commentId: number;
}) {
  const router = useRouter();

  const handleDelete = async () => {
    if (!confirm("댓글을 삭제할까요?")) return;
    // 권한이 없으면 오류 없이 0건이라 결과 길이까지 확인한다
    const { data, error } = await createClient()
      .from("comments")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", commentId)
      .select("id");
    if (error || !data?.length) {
      console.error(error);
      alert("댓글 삭제에 실패했습니다.");
      return;
    }
    router.refresh();
  };

  return (
    <button onClick={handleDelete} className="text-sm text-muted">
      삭제
    </button>
  );
}
