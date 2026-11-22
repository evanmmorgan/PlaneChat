import { useEffect, useRef, useState } from "react";
import { BreathingExercise } from "./components/BreathingExercise";
import { ChatWindow } from "./components/ChatWindow";
import { Header } from "./components/Header";
import { QuickQuestions } from "./components/QuickQuestions";
import { FlightTypeSelection } from "./components/FlightTypeSelection";
import { useChat, type Message } from "./hooks/useChat";

const STORAGE_KEY = "ask-the-captain-conversation";
const FLIGHT_TYPE_STORAGE_KEY = "ask-the-captain-flight-type";

const openingMessage = (): Message => ({
  id: "opening",
  role: "assistant",
  content:
    "Welcome aboard. I'm Captain Sam. Ask me anything about flying, from bumps and noises to how the plane stays safe. No question is too small.",
});

function readMessages(): Message[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [openingMessage()];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) && parsed.length ? parsed : [openingMessage()];
  } catch {
    return [openingMessage()];
  }
}

const validFlightTypes = new Set([
  "Airline flight",
  "Small plane",
  "Helicopter",
]);

function readFlightType(): string | null {
  try {
    const saved = localStorage.getItem(FLIGHT_TYPE_STORAGE_KEY);
    return saved &&
      (validFlightTypes.has(saved) || /^Other: .{1,80}$/.test(saved))
      ? saved
      : null;
  } catch {
    return null;
  }
}

declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  }
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onend: (() => void) | null;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}

function BackgroundCloud({ className }: { className: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 120 50"
      className={`pointer-events-none absolute h-auto ${className}`}
    >
      <path
        d="M16 43h78a18 18 0 0 0 0-36 18 18 0 0 0-17 12A22 22 0 0 0 36 17a19 19 0 0 0-20 26Z"
        fill="white"
      />
    </svg>
  );
}

export default function App() {
  const [breathingOpen, setBreathingOpen] = useState(false);
  const [flightType, setFlightType] = useState<string | null>(() => readFlightType());
  const [flightTypeSelectionOpen, setFlightTypeSelectionOpen] = useState(() => !readFlightType());
  const [draft, setDraft] = useState("");
  const [listening, setListening] = useState(false);
  const [speakReplies, setSpeakReplies] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const { messages, isStreaming, error, sendMessage, stopStreaming, clearMessages } =
    useChat(readMessages(), flightType);

  const selectFlightType = (selected: string) => {
    setFlightType(selected);
    try {
      localStorage.setItem(FLIGHT_TYPE_STORAGE_KEY, selected);
    } catch {
      // Persistence is optional.
    }
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // Persistence is optional; the chat continues to work in memory.
    }
  }, [messages]);

  useEffect(() => {
    if (!speakReplies) return;
    const latest = messages.at(-1);
    if (latest?.role === "assistant" && latest.content && !isStreaming) {
      window.speechSynthesis?.cancel();
      window.speechSynthesis?.speak(new SpeechSynthesisUtterance(latest.content));
    }
  }, [messages, isStreaming, speakReplies]);

  const hasUserMessage = messages.some((message) => message.role === "user");
  const speechSupported =
    typeof window !== "undefined" &&
    (Boolean(window.SpeechRecognition) || Boolean(window.webkitSpeechRecognition)) &&
    Boolean(window.speechSynthesis);

  const submit = () => {
    if (!draft.trim() || isStreaming) return;
    sendMessage(draft);
    setDraft("");
  };

  const startListening = () => {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) return;
    const recognition = new Recognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript;
      if (transcript) setDraft((current) => `${current}${current ? " " : ""}${transcript}`);
    };
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setListening(false);
  };

  const newConversation = () => {
    const opening = [openingMessage()];
    clearMessages(opening);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(opening));
    } catch {
      // Persistence is optional.
    }
  };

  return (
    <div className="relative isolate flex h-dvh min-h-[600px] flex-col overflow-hidden bg-sky text-slate-900">
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
        <BackgroundCloud className="left-[5%] top-[22%] w-28 opacity-60" />
        <BackgroundCloud className="right-[4%] top-[43%] w-24 opacity-50" />
        <BackgroundCloud className="bottom-[19%] left-[20%] w-20 opacity-40" />
      </div>
      <div className="relative z-10 flex min-h-0 flex-1 flex-col">
        <Header
          flightType={flightType}
          onChangeFlightType={() => setFlightTypeSelectionOpen(true)}
          onNewConversation={newConversation}
        />
        <main className="mx-auto flex min-h-0 w-full max-w-4xl flex-1 flex-col px-2 sm:px-4">
        <ChatWindow messages={messages} />

        {error && (
          <p role="alert" className="mx-3 mb-2 text-sm font-medium text-red-700">
            {error}
          </p>
        )}

        <div className="border-t border-slate-200 bg-calm px-2 pb-3 pt-3 sm:px-3">
          {!hasUserMessage && <QuickQuestions onSelect={sendMessage} />}
          <div className="flex items-end gap-2">
            <textarea
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  submit();
                }
              }}
              rows={1}
              maxLength={2500}
              aria-label="Message Captain Sam"
              placeholder="Ask Captain Sam..."
              className="max-h-32 min-h-11 flex-1 resize-y rounded-2xl border border-slate-300 bg-white px-4 py-3 text-[15px] text-slate-900 outline-none placeholder:text-slate-500 focus:border-blue-600 focus:ring-2 focus:ring-blue-200"
            />
            {isStreaming ? (
              <button
                type="button"
                onClick={stopStreaming}
                className="min-h-11 rounded-full bg-slate-700 px-4 py-3 text-sm font-bold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                Stop
              </button>
            ) : (
              <button
                type="button"
                onClick={submit}
                disabled={!draft.trim()}
                className="min-h-11 rounded-full bg-navy px-4 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                Send
              </button>
            )}
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setBreathingOpen(true)}
              className="rounded-full px-3 py-2 text-sm font-bold text-navy underline decoration-blue-300 underline-offset-4 hover:bg-sky focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              Breathe with me
            </button>
            {speechSupported && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={listening ? stopListening : startListening}
                  className="rounded-full border border-slate-300 px-3 py-2 text-sm font-semibold text-navy hover:bg-sky"
                  aria-label={listening ? "Stop voice input" : "Start voice input"}
                >
                  {listening ? "Listening..." : "Microphone"}
                </button>
                <label className="flex items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={speakReplies}
                    onChange={(event) => setSpeakReplies(event.target.checked)}
                    className="h-4 w-4"
                  />
                  Read aloud
                </label>
              </div>
            )}
          </div>
        </div>
        </main>
        <BreathingExercise open={breathingOpen} onClose={() => setBreathingOpen(false)} />
        <FlightTypeSelection
          open={flightTypeSelectionOpen}
          selected={flightType}
          onSelect={selectFlightType}
          onClose={() => setFlightTypeSelectionOpen(false)}
        />
      </div>
    </div>
  );
}
