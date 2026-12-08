import { Popover, Button, Flex, Box, TextArea } from "@radix-ui/themes";
import LLmService from "../LlmService";
export default function ChatWidget() {
  return (
    <Popover.Root>
      <Popover.Trigger className="fixed bottom-4 right-4">
        <Button variant="soft">AI 검색</Button>
      </Popover.Trigger>
      <Popover.Content width="500px">
        <Flex gap="3">
          <Box flexGrow="1">
            <LLmService />
          </Box>
        </Flex>
      </Popover.Content>
    </Popover.Root>
  );
}
