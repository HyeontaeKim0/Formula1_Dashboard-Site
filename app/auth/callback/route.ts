import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/board";

  // 우리 사이트 안 경로만 허용 ("/"로 시작하고 "//"는 아님)
  const safeNext =
    next.startsWith("/") && !next.startsWith("//") ? next : "/board";

  if (code) {
    const supabase = createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${safeNext}`);
    }
  }

  // 코드가 없거나 교환에 실패하면 게시판으로 돌려보내요
  return NextResponse.redirect(`${origin}/board`);
}
