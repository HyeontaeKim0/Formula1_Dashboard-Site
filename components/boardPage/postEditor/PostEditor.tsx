"use client";

import { useState } from "react";
import DeleteButton from "@/components/boardPage/button/DeleteButton";
import WriteForm from "@/components/boardPage/writeForm/WriteForm";

export default function PostEditor({
  post,
  isOwner,
  children,
}: {
  post: { id: number; title: string; content: string };
  isOwner: boolean;
  children: React.ReactNode;
}) {
  const [editing, setEditing] = useState(false);

  if (editing)
    return <WriteForm post={post} onDone={() => setEditing(false)} />;

  return (
    <>
      {isOwner && (
        <div className="flex justify-end gap-2">
          <button
            className="bg-asphalt text-white px-4 py-2 rounded-md"
            onClick={() => setEditing(true)}
          >
            수정
          </button>
          <DeleteButton postId={post.id} />
        </div>
      )}
      {children}
    </>
  );
}
