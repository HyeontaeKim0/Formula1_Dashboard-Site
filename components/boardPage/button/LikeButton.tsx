"use client";

import { useState } from "react";
import LoginPopup from "@/components/boardPage/loginPopup/LoginPopup";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function LikeButton({
  postId,
  initialLiked,
  initialCount,
  isLoggedIn,
}: {
  postId: number;
  initialLiked: boolean;
  initialCount: number;
  isLoggedIn: boolean;
}) {
  // 서버가 준 값은 "처음 값"일 뿐이다. 눌렀을 때 바뀌는 값은 여기서 들고 있는다
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [saving, setSaving] = useState(false);
  const [popupOpen, setPopupOpen] = useState(false);
  const router = useRouter();
  const handleToggle = async () => {
    if (!isLoggedIn) {
      setPopupOpen(true);
      return;
    }

    if (saving) return;
    setSaving(true);
    const supabase = createClient();
    const { error } = liked
      ? await supabase.from("post_likes").delete().eq("post_id", postId)
      : await supabase.from("post_likes").insert({ post_id: postId });
    if (error) {
      console.error(error);
      alert("좋아요 처리에 실패했습니다.");
      setSaving(false);
      return;
    }

    setLiked(!liked);
    if (liked) {
      setCount(count - 1);
    } else {
      setCount(count + 1);
    }
    setSaving(false);
    setPopupOpen(false);
    router.refresh();
  };

  return (
    <>
      <button
        onClick={handleToggle}
        disabled={saving}
        aria-pressed={liked}
        className="self-start rounded border px-4 py-2 text-sm"
      >
        {liked ? "♥" : "♡"} 좋아요 {count}
      </button>
      <LoginPopup
        open={popupOpen}
        onOpenChange={setPopupOpen}
        next={`/board/${postId}`}
        description="좋아요를 누르려면 먼저 로그인해 주세요."
      />
    </>
  );
}
