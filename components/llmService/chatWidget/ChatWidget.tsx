import { Popover, Flex, Box, TextArea } from "@radix-ui/themes";
import LLmService from "../LlmService";
import { FaRobot } from "react-icons/fa";

export default function ChatWidget() {
  return (
    <Popover.Root>
      <Popover.Trigger className="fixed bottom-10 right-10">
        {/* ai 버튼이라서 좀 눈에 띄게 스타일링 */}
        <div className="w-[70px] h-[70px] flex items-center justify-center cursor-pointer bg-red-500 text-white text-2xl font-bold border border-gray-300 rounded-full p-2 shadow-md hover:shadow-lg transition-shadow duration-300">
          <FaRobot size={40} />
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
