"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";

export default function LoginButton() {
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const [nickname, setNickname] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();

    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      setLoading(false);
    });

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) {
      setNickname(null);
      return;
    }
    createClient()
      .from("profiles")
      .select("nickname")
      .eq("id", user.id)
      .maybeSingle()
      .then(({ data }) => setNickname(data?.nickname ?? null));
  }, [user?.id]);

  const handleLogin = async () => {
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${location.origin}/auth/callback?next=${encodeURIComponent(pathname)}`,
      },
    });
  };

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
  };

  if (loading) return <div className="h-10" />;

  if (user) {
    return (
      <div className="flex items-center gap-3">
        <span>
          {nickname ? (
            <span>{nickname}</span>
          ) : (
            <Link href={`/onboarding?next=${encodeURIComponent(pathname)}`}>
              닉네임 정하기
            </Link>
          )}
        </span>
        <button onClick={handleLogout} className="rounded border px-4 py-2">
          로그아웃
        </button>
      </div>
    );
  }

  return (
    <button onClick={handleLogin} className="rounded border px-4 py-2">
      구글로 로그인
    </button>
  );
}
