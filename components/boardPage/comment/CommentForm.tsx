"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function CommentForm({
  postId,
  parentId = null, // 있으면 대댓글
  onDone, // 저장한 뒤 입력창을 닫고 싶을 때 (대댓글)
}: {
  postId: number;
  parentId?: number | null;
  onDone?: () => void;
}) {
  const [content, setContent] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) {
      setMessage("내용을 입력해 주세요.");
      return;
    }

    setMessage("");
    setSaving(true);
    const supabase = createClient();
    const { data, error } = parentId
      ? await supabase
          .from("comments")
          .insert({ post_id: postId, parent_id: parentId, content })
          .select("id")
      : await supabase
          .from("comments")
          .insert({ post_id: postId, content })
          .select("id");

    if (error || !data?.length) {
      console.error(error);
      setMessage(
        error?.message === "limit_comment"
          ? "댓글은 10초에 한 번만 달 수 있어요."
          : error?.message === "invalid_parent"
            ? "부모 댓글이 존재하지 않습니다."
            : "저장하지 못했어요.",
      );
      setSaving(false);
      return;
    }

    router.refresh();
    onDone?.();
    setSaving(false);
    setContent("");
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        maxLength={500}
        rows={2}
        aria-label={parentId ? "답글" : "댓글"}
        className="border border-gray-300 rounded-md p-2"
      />
      {message && <p className="text-sm text-red-600">{message}</p>}
      <button
        type="submit"
        disabled={saving}
        className="self-end rounded border px-4 py-2 text-sm"
      >
        {saving ? "저장 중..." : "등록"}
      </button>
    </form>
  );
}
