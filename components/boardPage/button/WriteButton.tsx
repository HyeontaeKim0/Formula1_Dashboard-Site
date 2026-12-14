"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import LoginPopup from "@/components/boardPage/loginPopup/LoginPopup";
import { createClient } from "@/lib/supabase/client";

export default function WriteButton() {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const handleClick = async () => {
    const { data } = await createClient().auth.getSession();
    if (data.session) router.push("/board/write");
    else setOpen(true);
  };

  return (
    <>
      <button
        onClick={handleClick}
        className="rounded-md bg-asphalt px-4 py-2 text-white"
      >
        글쓰기
      </button>
      <LoginPopup open={open} onOpenChange={setOpen} next="/board/write" />
    </>
  );
}
