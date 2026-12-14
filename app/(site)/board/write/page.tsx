import WriteForm from "@/components/boardPage/writeForm/WriteForm";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function WritePage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/board");

  const { data: profile } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();
  if (!profile) redirect("/onboarding?next=/board/write");

  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in">
      <WriteForm />
    </div>
  );
}
