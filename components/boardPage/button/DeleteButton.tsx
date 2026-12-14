"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function DeleteButton({ postId }: { postId: number }) {
  const router = useRouter();
  const handleDelete = async () => {
    if (!confirm("글을 삭제할까요?")) return;
    const { error } = await createClient()
      .from("posts")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", postId);
    if (error) {
      alert("글 삭제에 실패했습니다.");
      return;
    }
    alert("글이 삭제되었습니다.");
    router.replace("/board");
    router.refresh();
  };
  return (
    <button
      onClick={handleDelete}
      className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600"
    >
      삭제
    </button>
  );
}
