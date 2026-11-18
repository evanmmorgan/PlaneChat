import { useEffect, useRef } from "react";
import type { Message } from "../hooks/useChat";
import { MessageBubble } from "./MessageBubble";

export function ChatWindow({ messages }: { messages: Message[] }) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div
      className="flex-1 space-y-4 overflow-y-auto px-3 py-5 sm:px-5"
      aria-live="polite"
      aria-label="Conversation"
    >
      {messages.map((message) => (
        <MessageBubble key={message.id} message={message} />
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
