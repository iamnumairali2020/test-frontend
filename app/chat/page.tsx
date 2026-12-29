import { AppShell } from "@/components/app-shell"
import { ChatView } from "@/components/chat-view"

export default function ChatPage() {
  return (
    <AppShell title="Chat" contentClassName="overflow-hidden p-0">
      <ChatView />
    </AppShell>
  )
}
