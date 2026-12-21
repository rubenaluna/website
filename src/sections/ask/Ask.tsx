import { Divider } from "@/components/ui/Divider";
import { GlassCard } from "@/components/ui/GlassCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ask, MAX_QUESTION_CHARS } from "@/lib/ama";
import { SendHorizontal } from "lucide-react";
import { type FC, type FormEvent, useEffect, useRef, useState } from "react";
import { useAskTimeline } from "./use-ask-timeline";

const SUGGESTIONS = [
  "What do you do at Pienso?",
  "What's your tech stack?",
  "What have you built with LLMs?",
];

export const Ask: FC = () => {
  useAskTimeline();

  const [question, setQuestion] = useState("");
  const [asked, setAsked] = useState("");
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const cancel = useRef<(() => void) | null>(null);
  const answerRef = useRef<HTMLDivElement>(null);

  useEffect(() => () => cancel.current?.(), []);

  useEffect(() => {
    // Keep the newest streamed text in view.
    answerRef.current?.scrollTo({ top: answerRef.current.scrollHeight });
  }, [answer]);

  const submit = (text: string) => {
    const q = text.trim();
    if (!q || loading) return;

    cancel.current?.();
    setQuestion("");
    setAsked(q);
    setAnswer("");
    setError("");
    setLoading(true);

    cancel.current = ask(q, {
      onToken: (t) => setAnswer((prev) => prev + t),
      onDone: () => setLoading(false),
      onError: (message) => {
        setError(message);
        setLoading(false);
      },
    });
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    submit(question);
  };

  return (
    <section
      id="ask"
      className="ask w-screen h-screen pt-[calc(25vh+4rem)]"
      aria-label="Ask me anything section"
    >
      <div className="ask-body max-w-7xl h-full mx-auto flex flex-col justify-center px-6">
        <div className="ask-content h-full flex flex-col justify-start">
          <div className="max-w-3xl mx-auto w-full">
            <GlassCard className="p-6 lg:p-10">
              <SectionHeader text="Ask Me Anything" />
              <div className="space-y-6">
                <div className="space-y-3 text-center">
                  <h3 className="mono leading-tight uppercase font-light text-gray-200">
                    Ask my AI about my work
                  </h3>
                  <Divider width="sm" className="mx-auto" />
                  <p className="text-sm lg:text-base text-gray-400">
                    Answers are generated from my résumé and notes, in my own
                    voice. It can be wrong, so double-check anything important.
                  </p>
                </div>

                <form onSubmit={onSubmit} className="flex gap-2">
                  <input
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    maxLength={MAX_QUESTION_CHARS}
                    placeholder="Ask me anything…"
                    aria-label="Your question"
                    className="flex-1 min-w-0 rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-gray-200 placeholder:text-gray-500 focus:outline-none focus:border-white/30"
                  />
                  <button
                    type="submit"
                    disabled={loading || !question.trim()}
                    aria-label="Send question"
                    className="border border-white/10 rounded-lg px-4 backdrop-blur-sm hover:bg-white/10 transition-colors disabled:opacity-40 disabled:hover:bg-transparent"
                  >
                    <SendHorizontal className="w-5 h-5" />
                  </button>
                </form>

                {!asked && (
                  <div className="flex flex-wrap justify-center gap-2">
                    {SUGGESTIONS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => submit(s)}
                        className="mono text-xs rounded-full border border-white/10 px-3 py-1.5 text-gray-300 hover:bg-white/10 transition-colors"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}

                {asked && (
                  <div
                    ref={answerRef}
                    className="max-h-[40vh] overflow-y-auto space-y-3 text-left"
                    aria-live="polite"
                  >
                    <p className="mono text-xs uppercase text-gray-500">
                      {asked}
                    </p>
                    {error ? (
                      <p className="text-red-300">{error}</p>
                    ) : (
                      <p className="whitespace-pre-wrap text-gray-200">
                        {answer}
                        {loading && (
                          <span className="inline-block w-2 h-4 ml-1 align-middle bg-white/70 animate-pulse" />
                        )}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </GlassCard>
          </div>
        </div>
      </div>
    </section>
  );
};
