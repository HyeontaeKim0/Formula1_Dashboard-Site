"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function WriteForm() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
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
    const { error } = await createClient()
      .from("posts")
      .insert({ title, content });

    if (error) {
      console.error(error);
      setMessage(
        error.message === "limit_minute"
          ? "글은 1분에 한 번만 쓸 수 있어요."
          : error.message === "limit_day"
            ? "하루에 쓸 수 있는 글은 20개예요."
            : "저장하지 못했어요.",
      );
      setSaving(false);
      return;
    }

    router.push("/board");
    router.refresh();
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
      {message && <p className="text-red-500 text-sm">{message}</p>}
    </form>
  );
}
