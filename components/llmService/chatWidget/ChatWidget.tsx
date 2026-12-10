import { Popover, Flex, Box, TextArea } from "@radix-ui/themes";
import LLmService from "../LlmService";
import Image from "next/image";
import headset from "@/assets/img/mascot/headset.png";

export default function ChatWidget() {
  return (
    <Popover.Root>
      <Popover.Trigger className="fixed bottom-10 right-10">
        {/* ai 버튼이라서 좀 눈에 띄게 스타일링 */}
        <div className="cursor-pointer">
          {/* relative는 Trigger의 fixed를 덮어쓰지 않게 한 겹 안쪽에 둔다 */}
          <div className="relative">
            <div className="flex h-[70px] w-[70px] items-end justify-center overflow-hidden rounded-full border border-gray-300 bg-white shadow-md transition-shadow duration-300 hover:shadow-lg">
              <Image
                src={headset}
                alt="AI 검색"
                width={70}
                height={70}
                className="h-full w-full object-cover object-top"
              />
            </div>
            {/* 캐릭터만으로는 채팅 버튼으로 안 읽혀서 배지를 붙인다 */}
            <span className="absolute -right-1 -top-1 rounded-full bg-asphalt px-2 py-0.5 text-xs font-bold text-white shadow">
              AI
            </span>
          </div>
        </div>
      </Popover.Trigger>
      <Popover.Content
        width="400px"
        maxWidth="calc(100vw - 32px)"
        collisionPadding={16}
      >
        <Flex gap="3">
          <Box flexGrow="1">
            <LLmService />
          </Box>
        </Flex>
      </Popover.Content>
    </Popover.Root>
  );
}
