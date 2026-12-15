"use client";

import { useState } from "react";
import CommentForm from "./CommentForm";

export default function ReplyToggle({
  postId,
  parentId,
}: {
  postId: number;
  parentId: number;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button onClick={() => setOpen(!open)} className="text-sm text-muted">
        {open ? "취소" : "답글"}
      </button>
      {open && (
        <CommentForm
          postId={postId}
          parentId={parentId}
          onDone={() => setOpen(false)}
        />
      )}
    </div>
  );
}
