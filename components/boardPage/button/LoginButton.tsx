"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";

export default function LoginButton() {
  const pathname = usePathname();
  const router = useRouter();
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

  // 로그인했는데 닉네임이 없으면 어느 화면이든 닉네임 화면으로 보낸다.
  // 저장한 직후의 값을 알 수 있게 화면이 바뀔 때마다 다시 조회한다.
  useEffect(() => {
    if (!user) {
      setNickname(null);
      return;
    }
    let ignore = false;
    createClient()
      .from("profiles")
      .select("nickname")
      .eq("id", user.id)
      .maybeSingle()
      .then(({ data, error }) => {
        // 조회 실패는 "닉네임 없음"이 아니다. 보내지 않는다.
        if (ignore || error) return;
        setNickname(data?.nickname ?? null);
        if (!data && pathname !== "/onboarding") {
          router.replace(`/onboarding?next=${encodeURIComponent(pathname)}`);
        }
      });
    return () => {
      ignore = true;
    };
  }, [user?.id, pathname, router]);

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
    // 닉네임 화면은 로그인이 있어야 하므로 첫 화면으로 보낸다
    if (pathname === "/onboarding") router.push("/");
  };

  if (loading) return <div className="h-10" />;

  if (user) {
    return (
      <div className="flex items-center gap-3">
        {nickname ? (
          <span>{nickname}</span>
        ) : (
          pathname !== "/onboarding" && (
            <Link href={`/onboarding?next=${encodeURIComponent(pathname)}`}>
              닉네임 정하기
            </Link>
          )
        )}
        <button onClick={handleLogout} className="rounded border px-4 py-2">
          로그아웃
        </button>
      </div>
    );
  }

  return (
    <button onClick={handleLogin} className="rounded border px-4 py-2">
      로그인
    </button>
  );
}
