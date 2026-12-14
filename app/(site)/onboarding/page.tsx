import { redirect } from "next/navigation";
import OnboardingForm from "@/components/boardPage/onboardingForm/OnboardingForm";
import { createClient } from "@/lib/supabase/server";
import { getSafeNext } from "@/lib/utils/safeNext";

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: { next?: string };
}) {
  const next = getSafeNext(searchParams.next ?? null);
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
  if (profile) redirect(next);

  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in">
      <OnboardingForm next={next} />
    </div>
  );
}
