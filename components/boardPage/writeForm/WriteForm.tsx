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
      setMessage("저장하지 못했어요.");
      setSaving(false);
      return;
    }

    router.push("/board");
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label htmlFor="title">제목</label>
        <input
          type="text"
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>
      <div>
        <label htmlFor="content">내용</label>
        <textarea
          id="content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
      </div>
      <button type="submit" disabled={saving}>
        {saving ? "저장 중..." : "저장"}
      </button>
      {message && <p className="text-red-500">{message}</p>}
    </form>
  );
}
