import { ask, MAX_QUESTION_CHARS, type Turn } from "@/lib/ama";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { MessageCircle, RotateCcw, SendHorizontal, X } from "lucide-react";
import { type FC, type FormEvent, useEffect, useRef, useState } from "react";
import ReactMarkdown, { type Components } from "react-markdown";

interface Message {
  id: number;
  role: "user" | "assistant";
  text: string;
  error?: boolean;
}

// Claude answers in markdown. react-markdown does not render raw HTML, so this
// is safe for model output; links open in a new tab.
const markdownComponents: Components = {
  p: ({ children }) => <p className="mb-3 last:mb-0">{children}</p>,
  ul: ({ children }) => (
    <ul className="mb-3 last:mb-0 list-disc pl-5 space-y-1.5">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="mb-3 last:mb-0 list-decimal pl-5 space-y-1.5">{children}</ol>
  ),
  strong: ({ children }) => (
    <strong className="font-semibold text-white">{children}</strong>
  ),
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="underline underline-offset-2 hover:text-white"
    >
      {children}
    </a>
  ),
  code: ({ children }) => (
    <code className="mono rounded bg-white/10 px-1 py-0.5 text-[0.85em]">
      {children}
    </code>
  ),
};

const SUGGESTIONS = [
  "What do you do at Pienso?",
  "What's your tech stack?",
  "What have you built with LLMs?",
];

export const ChatPanel: FC = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const cancel = useRef<(() => void) | null>(null);
  const nextId = useRef(1);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => () => cancel.current?.(), []);

  // Keep the newest text in view while an answer streams in.
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages, open]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const patchLast = (patch: (m: Message) => Message) =>
    setMessages((prev) => [...prev.slice(0, -1), patch(prev[prev.length - 1])]);

  // Completed earlier messages, so follow-ups like "tell me more" make sense.
  // Failed and still-streaming replies are left out.
  const historyFor = (previous: Message[]): Turn[] =>
    previous
      .filter((m) => m.text && !m.error)
      .map((m) => ({
        role: m.role === "user" ? "USER" : "ASSISTANT",
        text: m.text,
      }));

  const newChat = () => {
    cancel.current?.();
    setMessages([]);
    setLoading(false);
    setInput("");
    inputRef.current?.focus();
  };

  const submit = (text: string) => {
    const q = text.trim();
    if (!q || loading) return;
    const history = historyFor(messages);

    setInput("");
    setLoading(true);
    setMessages((prev) => [
      ...prev,
      { id: nextId.current++, role: "user", text: q },
      { id: nextId.current++, role: "assistant", text: "" },
    ]);

    track("chat_question_asked", { question: q });
    let answer = "";

    cancel.current = ask(
      q,
      {
        onToken: (t) => {
          answer += t;
          patchLast((m) => ({ ...m, text: m.text + t }));
        },
        onDone: () => {
          track("chat_answered", { question: q, answer });
          setLoading(false);
        },
        onError: (message) => {
          track("chat_failed", { question: q, error: message });
          patchLast((m) => ({ ...m, text: message, error: true }));
          setLoading(false);
        },
      },
      history,
    );
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    submit(input);
  };

  return (
    <>
      {/* `final` is faded in by the hero intro timeline, alongside the last hero
          elements. It lives on a wrapper because GSAP sets inline opacity, which
          would override the button's own hide-while-open styling. */}
      <div className="final fixed bottom-6 right-6 z-99">
        <button
          type="button"
          onClick={() => {
            track("chat_opened");
            setOpen(true);
          }}
          aria-label="Open chat: ask me anything"
          aria-expanded={open}
          aria-controls="chat-panel"
          className={cn(
            "flex items-center justify-center rounded-full border border-white/15 bg-black/60 p-4 backdrop-blur-md shadow-lg hover:bg-white/10 transition-all duration-300",
            open && "pointer-events-none opacity-0 translate-y-2",
          )}
        >
          <MessageCircle className="w-6 h-6 text-brand" />
        </button>
      </div>

      <div
        id="chat-panel"
        role="dialog"
        aria-label="Ask me anything chat"
        aria-hidden={!open}
        className={cn(
          // Mobile: fill the whole viewport. md and up: floating card, bottom-right.
          "fixed z-99 inset-0 flex flex-col overflow-hidden bg-black/90 backdrop-blur-md transition-all duration-300",
          "md:inset-auto md:bottom-6 md:right-6 md:w-[26rem] md:h-[min(34rem,calc(100dvh-7rem))] md:rounded-2xl md:border md:border-white/15 md:bg-black/80 md:shadow-2xl md:origin-bottom-right",
          open
            ? "opacity-100 translate-y-0 md:scale-100"
            : "invisible opacity-0 translate-y-6 md:translate-y-4 md:scale-95",
        )}
      >
        <div className="flex items-center justify-between px-4 h-14 md:h-12 shrink-0 border-b border-white/10 pt-[env(safe-area-inset-top)] box-content">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-brand" />
            <span className="mono text-xs font-light uppercase">
              Ask me anything
            </span>
          </div>
          <div className="flex items-center gap-1">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={newChat}
                aria-label="Start a new chat"
                title="New chat"
                className="p-2 rounded hover:bg-white/10 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Collapse chat"
              className="p-2 -mr-2 rounded hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5 md:w-4 md:h-4" />
            </button>
          </div>
        </div>

        <div
          ref={listRef}
          className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 space-y-4"
          aria-live="polite"
        >
          {messages.length === 0 ? (
            <div className="space-y-4">
              <p className="text-sm text-gray-400">
                Ask my AI about my work. Answers come from my résumé and notes,
                in my own voice. It can be wrong, so double-check anything
                important. Questions and answers are logged.
              </p>
              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => submit(s)}
                    className="mono text-xs rounded-full border border-brand/30 px-3 py-1.5 text-brand hover:bg-brand/10 transition-colors text-left"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m, i) => (
              <div
                key={m.id}
                className={cn(
                  "text-sm leading-relaxed",
                  m.role === "user"
                    ? "ml-8 rounded-xl rounded-br-sm bg-brand/15 px-3 py-2 text-gray-100 whitespace-pre-wrap"
                    : "mr-4",
                  m.role === "assistant" &&
                    (m.error ? "text-red-300" : "text-gray-200"),
                )}
              >
                {m.role === "assistant" && !m.error ? (
                  <ReactMarkdown components={markdownComponents}>
                    {m.text}
                  </ReactMarkdown>
                ) : (
                  m.text
                )}
                {loading && i === messages.length - 1 && !m.error && (
                  <span className="inline-block w-2 h-4 align-middle bg-brand animate-pulse" />
                )}
              </div>
            ))
          )}
        </div>

        <form
          onSubmit={onSubmit}
          className="flex gap-2 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shrink-0 border-t border-white/10"
        >
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={MAX_QUESTION_CHARS}
            placeholder="Ask me anything…"
            aria-label="Your question"
            className="flex-1 min-w-0 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-base md:text-sm text-gray-200 placeholder:text-gray-500 focus:outline-none focus:border-brand/60"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Send question"
            className="border border-white/10 rounded-lg px-3 text-brand hover:bg-brand/10 transition-colors disabled:opacity-40 disabled:hover:bg-transparent"
          >
            <SendHorizontal className="w-4 h-4" />
          </button>
        </form>
      </div>
    </>
  );
};
