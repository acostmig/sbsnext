import { Chat } from "@/components/chat/chat";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Chat with the SBSNext AI Assistant",
  description:
    "Describe what keeps breaking, or ask what SBSNext does and who we've worked with.",
  path: "/chat/",
  noIndex: true,
});

export default function ChatPage() {
  return <Chat />;
}
