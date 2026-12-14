"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function WriteForm({
  post,
  onDone,
}: {
  post?: { id: number; title: string; content: string };
  onDone?: () => void;
}) {
  const [title, setTitle] = useState(post?.title ?? "");
  const [content, setContent] = useState(post?.content ?? "");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setMessage("제목과 내용을 입력해 주세요.");
      return;
    }

    setMessage("");
    setSaving(true);
    const supabase = createClient();
    const { data, error } = post
      ? await supabase
          .from("posts")
          .update({ title, content })
          .eq("id", post.id)
          .select("id")
      : await supabase.from("posts").insert({ title, content }).select("id");

    if (error || !data?.length) {
      console.error(error);
      setMessage(
        error?.message === "limit_minute"
          ? "글은 1분에 한 번만 쓸 수 있어요."
          : error?.message === "limit_day"
            ? "하루에 쓸 수 있는 글은 20개예요."
            : "저장하지 못했어요.",
      );
      setSaving(false);
      return;
    }

    if (post) {
      router.refresh(); // 지금 화면(상세)을 다시 읽기
      onDone?.();
    } else {
      router.push("/board"); // 먼저 이동하고
      router.refresh(); // 도착한 목록을 다시 읽기
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="flex flex-col gap-2">
        <label htmlFor="title">제목</label>
        <input
          type="text"
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="border border-gray-300 rounded-md p-2"
        />
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="content">내용</label>
        <textarea
          id="content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="border border-gray-300 rounded-md p-2"
        />
      </div>
      <button
        type="submit"
        disabled={saving}
        className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 mt-4 w-full"
      >
        {saving ? "저장 중..." : "저장"}
      </button>
      <button
        type="button"
        onClick={() => (post ? onDone?.() : router.push("/board"))}
        className="bg-gray-200 text-black px-4 py-2 rounded-md hover:bg-gray-300 mt-4 w-full"
      >
        취소
      </button>
      {message && <p className="text-red-500 text-sm">{message}</p>}
    </form>
  );
}
