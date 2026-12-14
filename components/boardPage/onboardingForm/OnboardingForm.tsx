"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function OnboardingForm({ next }: { next: string }) {
  const router = useRouter();
  const [nickname, setNickname] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[가-힣a-zA-Z0-9]{2,12}$/.test(nickname)) {
      setMessage("닉네임은 한글·영문·숫자 2~12자예요.");
      return;
    }

    setSaving(true);
    setMessage("");
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setMessage("로그인이 필요해요.");
      setSaving(false);
      return;
    }

    const { error } = await supabase
      .from("profiles")
      .insert({ id: user.id, nickname });

    if (error) {
      setMessage(
        error.code === "23505"
          ? "이미 쓰는 닉네임이에요."
          : "저장하지 못했어요. 잠시 후 다시 시도해주세요.",
      );
      setSaving(false);
      return;
    }

    router.replace(next);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold">OnboardingForm</h1>
      <form onSubmit={handleSubmit}>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label htmlFor="nickname" className="text-sm font-medium">
              Nickname
            </label>
            <input
              type="text"
              id="nickname"
              className="w-full p-2 border border-gray-300 rounded-md"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
            />
          </div>
          <div className="text-sm text-red-500">{message}</div>
          <button
            type="submit"
            className="bg-blue-500 text-white p-2 rounded-md"
          >
            {saving ? "저장중..." : "저장하기"}
          </button>
        </div>
      </form>
    </div>
  );
}
