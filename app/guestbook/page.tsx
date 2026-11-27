import { pageMetadata } from "@/lib/metadata"

import { SectionPage } from "@/components/section-page"

import { MessageForm } from "@/features/guestbook/components/message-form"
import { MessageList } from "@/features/guestbook/components/message-list"

export const metadata = pageMetadata("留言板", "留下问候、想法，或者聊聊这个博客。", "/guestbook")

export default function GuestbookPage() {
  return (
    <SectionPage title="留言板" headline="A place to say hello, share a thought, and leave a little kindness." description="留下问候、想法，或者聊聊这个博客。">
      <MessageForm />
      <MessageList />
    </SectionPage>
  )
}
