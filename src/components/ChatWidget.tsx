"use client";

import { useEffect, useRef, useState } from "react";
import { CHAT_ENDPOINT, OPEN_CHAT_EVENT } from "@/lib/chat-constants";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  suggestedOptions?: string[];
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hi! I am the WallpaperRollPlanner.com AI Advisor. Ask me how many rolls your walls need, how straight vs. half-drop repeats affect waste, or which peel-and-stick, non-woven, spatula, or seam roller fits your room.",
      suggestedOptions: [
        "How do I calculate rolls with a 24-inch half-drop repeat?",
        "Peel-and-stick vs traditional non-woven for a bathroom?",
        "Which smoothing spatula and seam roller do I need?",
      ],
    },
  ]);

  const visitorIdRef = useRef<string>("wrp-visitor");
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("wrp_visitor_id");
      if (stored) {
        visitorIdRef.current = stored;
      } else {
        const id = "wrp-" + Math.random().toString(36).slice(2, 10);
        localStorage.setItem("wrp_visitor_id", id);
        visitorIdRef.current = id;
      }
    } catch {
      // ignore storage errors
    }

    const onOpen = (e: Event) => {
      const custom = e as CustomEvent<{ prompt?: string }>;
      setOpen(true);
      if (custom.detail?.prompt) {
        setInput(custom.detail.prompt);
      }
    };

    window.addEventListener(OPEN_CHAT_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_CHAT_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, open]);

  const sendMessage = async (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if (!text || loading) return;

    setInput("");
    const nextHistory = [...messages, { role: "user" as const, content: text }];
    setMessages(nextHistory);
    setLoading(true);

    try {
      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          session_id: sessionId,
          visitor_id: visitorIdRef.current,
          page_url: typeof window !== "undefined" ? window.location.pathname : "/",
        }),
      });

      const data = await res.json();
      if (data.session_id) setSessionId(data.session_id);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            data.reply ||
            "Try entering both wallpapers into our 2-design calculator above to see which generates less pattern waste for your room.",
          suggestedOptions: Array.isArray(data.suggested_options)
            ? data.suggested_options
            : undefined,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Connection hiccup! Please try again in a moment, or use our interactive Roll & 2-Design Cost Calculator at the top of the page.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Open Wallpaper AI Advisor"
        className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-full bg-[#1b3b36] px-5 py-3 text-sm font-semibold text-white shadow-lg hover:bg-[#112824] transition-all cursor-pointer"
      >
        <span className="h-2.5 w-2.5 rounded-full bg-[#4ade80]" />
        <span>{open ? "Close Advisor" : "Wallpaper AI"}</span>
      </button>

      {open && (
        <div className="fixed bottom-20 right-5 z-50 flex h-[480px] w-[350px] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-2xl border border-[#e5dfd3] bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-[#1b3b36] px-4 py-3 text-white">
            <div>
              <p className="text-sm font-bold">WallpaperRollPlanner AI</p>
              <p className="text-[11px] text-[#b7d6cf]">
                Roll Math · Pattern Repeat · Tool Advice
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg px-2 py-1 text-xs text-white/80 hover:bg-white/10"
            >
              ✕
            </button>
          </div>

          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto bg-[#faf8f4] p-3.5">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${
                  m.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    m.role === "user"
                      ? "bg-[#1b3b36] text-white"
                      : "border border-[#e5dfd3] bg-white text-[#171a1c]"
                  }`}
                >
                  {m.content}
                </div>
                {m.role === "assistant" &&
                  m.suggestedOptions &&
                  m.suggestedOptions.length > 0 &&
                  idx === messages.length - 1 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {m.suggestedOptions.map((opt, j) => (
                        <button
                          key={j}
                          type="button"
                          onClick={() => sendMessage(opt)}
                          className="rounded-full border border-[#d6cfc2] bg-white px-2.5 py-1 text-[11px] font-medium text-[#1b3b36] hover:border-[#1b3b36] cursor-pointer"
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  )}
              </div>
            ))}
            {loading && (
              <div className="inline-block rounded-2xl border border-[#e5dfd3] bg-white px-3.5 py-2 text-xs text-[#52595f]">
                Calculating...
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex items-center gap-2 border-t border-[#e5dfd3] bg-white p-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about rolls, repeats, or tools..."
              className="flex-1 rounded-xl border border-[#e5dfd3] bg-[#faf8f4] px-3 py-2 text-xs text-[#171a1c] focus:border-[#1b3b36] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="rounded-xl bg-[#c55d2d] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#a84b20] disabled:opacity-50 cursor-pointer"
            >
              Send
            </button>
          </form>
        </div>
      )}
    </>
  );
}
