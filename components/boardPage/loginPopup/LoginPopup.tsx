"use client";

import { Button, Dialog, Flex } from "@radix-ui/themes";
import { createClient } from "@/lib/supabase/client";

export default function LoginPopup({
  open,
  onOpenChange,
  next,
  description = "글을 쓰려면 먼저 로그인해 주세요.",
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  next: string;
  description?: string;
}) {
  const handleLogin = async () => {
    await createClient().auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Content maxWidth="360px">
        <Dialog.Title>로그인이 필요해요</Dialog.Title>
        <Dialog.Description>{description}</Dialog.Description>
        <Flex gap="3" mt="4" justify="end">
          <Dialog.Close>
            <Button variant="soft" color="gray">
              닫기
            </Button>
          </Dialog.Close>
          <Button color="gray" highContrast onClick={handleLogin}>
            구글로 로그인
          </Button>
        </Flex>
      </Dialog.Content>
    </Dialog.Root>
  );
}
