import type { Message } from "../hooks/useChat";
import { toPlainText } from "../utils/plainText";

export function MessageBubble({ message }: { message: Message }) {
  const isCaptain = message.role === "assistant";
  return (
    <div className={`flex ${isCaptain ? "justify-start" : "justify-end"} items-end gap-2`}>
      {isCaptain && (
        <div aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy text-xs font-bold text-white">
          CS
        </div>
      )}
      <div
        className={`max-w-[82%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-[15px] leading-relaxed sm:max-w-[72%] ${
          isCaptain
            ? "rounded-bl-sm bg-white text-slate-800 shadow-sm ring-1 ring-slate-200"
            : "rounded-br-sm bg-navy text-white"
        }`}
      >
        {message.content
          ? toPlainText(message.content)
          : <span className="text-slate-500">Captain is typing...</span>}
      </div>
    </div>
  );
}
