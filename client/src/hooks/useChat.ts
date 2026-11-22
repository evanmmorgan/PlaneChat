import { useCallback, useRef, useState } from "react";
import { toPlainText } from "../utils/plainText";

export type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2)}`;

export function useChat(initialMessages: Message[], flightType: string | null) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState("");
  const abortRef = useRef<AbortController | null>(null);

  const sendMessage = useCallback(async (content: string) => {
    const trimmed = content.trim();
    if (!trimmed || isStreaming) return;

    setError("");
    const userMessage: Message = { id: makeId(), role: "user", content: trimmed };
    const assistantMessage: Message = { id: makeId(), role: "assistant", content: "" };
    const nextMessages = [...messages, userMessage];
    setMessages([...nextMessages, assistantMessage]);
    setIsStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;
    const apiUrl = import.meta.env.VITE_API_URL || "";

    try {
      const response = await fetch(`${apiUrl}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.map(({ role, content: text }) => ({ role, content: text })),
          flightType,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        let message = "I couldn't receive that message. Please try again.";
        try {
          const data = await response.json();
          if (data.error) message = data.error;
        } catch {
          // Keep the friendly fallback.
        }
        setError(message);
        setMessages((current) =>
          current.map((item) => item.id === assistantMessage.id
            ? { ...item, content: "I couldn't receive that message. Please try again." }
            : item),
        );
        return;
      }

      if (!response.body) throw new Error("No response stream");
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const blocks = buffer.split("\n\n");
        buffer = blocks.pop() || "";

        for (const block of blocks) {
          const line = block.split("\n").find((item) => item.startsWith("data: "));
          if (!line) continue;
          const event = JSON.parse(line.slice(6));
          if (event.type === "text") {
            setMessages((current) =>
              current.map((item) => item.id === assistantMessage.id
                ? { ...item, content: item.content + event.text }
                : item),
            );
          }
          if (event.type === "done") {
            setMessages((current) =>
              current.map((item) => item.id === assistantMessage.id
                ? { ...item, content: toPlainText(item.content) }
                : item),
            );
            setIsStreaming(false);
          }
        }
      }
    } catch (caught) {
      if (caught instanceof DOMException && caught.name === "AbortError") return;
      setError("I lost radio contact for a second. Try asking again.");
      setMessages((current) =>
        current.map((item) => item.id === assistantMessage.id
          ? { ...item, content: "I lost radio contact for a second. Try asking again." }
          : item),
      );
    } finally {
      abortRef.current = null;
      setIsStreaming(false);
    }
  }, [messages, isStreaming, flightType]);

  const stopStreaming = useCallback(() => {
    abortRef.current?.abort();
    setIsStreaming(false);
  }, []);

  const clearMessages = useCallback((initialMessages: Message[]) => {
    abortRef.current?.abort();
    setIsStreaming(false);
    setError("");
    setMessages(initialMessages);
  }, []);

  return { messages, isStreaming, error, sendMessage, stopStreaming, clearMessages };
}
