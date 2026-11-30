"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Leaf, X, Send, MessageCircle, Loader2 } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const WELCOME_MESSAGE: Message = {
  role: "assistant",
  content:
    "Hi! I'm **EcoGuide** 🌿, your sustainable shopping assistant on GreenMarket.\n\nI can help you:\n- Find eco-friendly products\n- Understand sustainability certifications\n- Navigate our product categories\n\nHow can I help you shop sustainably today?",
};

/** Render markdown-ish text: **bold**, [text](url), newlines */
function renderContent(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\)|\n)/g);
  return parts.map((part, i) => {
    if (part === "\n") return <br key={i} />;
    const bold = part.match(/^\*\*(.+)\*\*$/);
    if (bold) return <strong key={i}>{bold[1]}</strong>;
    const link = part.match(/^\[(.+)\]\((.+)\)$/);
    if (link)
      return (
        <a
          key={i}
          href={link[2]}
          className="underline text-[#2D5A3D] hover:text-[#1a3a26]"
          target={link[2].startsWith("http") ? "_blank" : undefined}
          rel={link[2].startsWith("http") ? "noopener noreferrer" : undefined}
        >
          {link[1]}
        </a>
      );
    return <span key={i}>{part}</span>;
  });
}

export default function AIChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  /* Auto-scroll to latest message */
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  /* Focus input when opened */
  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
      if (messages.length === 0) {
        setMessages([WELCOME_MESSAGE]);
      }
    }
  }, [isOpen, messages.length]);

  const sendMessage = useCallback(async () => {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg: Message = { role: "user", content: text };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages.filter((m) => m.role !== "assistant" || m !== WELCOME_MESSAGE),
        }),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as { reply?: string; error?: string };
      const reply = data.reply ?? "Sorry, I couldn't get a response. Please try again.";
      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Oops! I'm having trouble connecting right now. Please try again in a moment 🌿",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }, [input, loading, messages]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setIsOpen((o) => !o)}
        aria-label="Open EcoGuide chat"
        className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full px-4 py-3 shadow-lg
                   bg-[#2D5A3D] text-white hover:bg-[#1a3a26] transition-all duration-200
                   focus:outline-none focus:ring-2 focus:ring-[#2D5A3D] focus:ring-offset-2"
      >
        {isOpen ? (
          <X className="h-5 w-5" />
        ) : (
          <>
            <Leaf className="h-5 w-5" />
            <span className="text-sm font-semibold">EcoGuide</span>
          </>
        )}
      </button>

      {/* Chat panel */}
      {isOpen && (
        <div
          className="fixed bottom-20 right-6 z-50 w-[360px] max-w-[calc(100vw-2rem)]
                     flex flex-col rounded-2xl shadow-2xl border border-stone-200
                     bg-white overflow-hidden"
          style={{ maxHeight: "520px" }}
        >
          {/* Header */}
          <div className="flex items-center gap-3 px-4 py-3 bg-[#2D5A3D] text-white shrink-0">
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-white/20">
              <Leaf className="h-4 w-4" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-sm leading-tight">EcoGuide AI</p>
              <p className="text-xs text-white/70">Your sustainable shopping assistant</p>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
              className="p-1 rounded-full hover:bg-white/20 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FAF7F2]" style={{ minHeight: 0 }}>
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {msg.role === "assistant" && (
                  <div className="flex items-end gap-2 max-w-[85%]">
                    <div className="w-6 h-6 rounded-full bg-[#2D5A3D] flex items-center justify-center shrink-0 mb-1">
                      <Leaf className="h-3 w-3 text-white" />
                    </div>
                    <div className="rounded-2xl rounded-bl-sm px-3 py-2 text-sm bg-[#EEF4F0] text-stone-900 shadow-sm">
                      {renderContent(msg.content)}
                    </div>
                  </div>
                )}
                {msg.role === "user" && (
                  <div className="max-w-[85%] rounded-2xl rounded-br-sm px-3 py-2 text-sm bg-[#B85D3B] text-white shadow-sm">
                    {msg.content}
                  </div>
                )}
              </div>
            ))}

            {/* Loading indicator */}
            {loading && (
              <div className="flex justify-start">
                <div className="flex items-end gap-2">
                  <div className="w-6 h-6 rounded-full bg-[#2D5A3D] flex items-center justify-center shrink-0 mb-1">
                    <Leaf className="h-3 w-3 text-white" />
                  </div>
                  <div className="rounded-2xl rounded-bl-sm px-4 py-3 bg-[#EEF4F0] shadow-sm">
                    <div className="flex items-center gap-1">
                      <span className="w-2 h-2 bg-[#2D5A3D] rounded-full animate-bounce [animation-delay:-0.3s]" />
                      <span className="w-2 h-2 bg-[#2D5A3D] rounded-full animate-bounce [animation-delay:-0.15s]" />
                      <span className="w-2 h-2 bg-[#2D5A3D] rounded-full animate-bounce" />
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input bar */}
          <div className="shrink-0 flex items-center gap-2 px-3 py-3 border-t border-stone-200 bg-white">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about eco-friendly products…"
              disabled={loading}
              className="flex-1 text-sm bg-[#FAF7F2] border border-stone-200 rounded-full px-4 py-2
                         text-stone-900 placeholder:text-stone-400 outline-none
                         focus:border-[#2D5A3D] focus:ring-1 focus:ring-[#2D5A3D]
                         disabled:opacity-50 transition-colors"
            />
            <button
              onClick={sendMessage}
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="flex items-center justify-center w-9 h-9 rounded-full shrink-0
                         bg-[#B85D3B] text-white hover:bg-[#9E4C2E] transition-colors
                         disabled:opacity-40 disabled:cursor-not-allowed focus:outline-none
                         focus:ring-2 focus:ring-[#B85D3B] focus:ring-offset-1"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </button>
          </div>

          {/* Powered by footer */}
          <div className="shrink-0 px-4 py-1.5 bg-[#FAF7F2] border-t border-stone-100 text-center">
            <p className="text-[10px] text-stone-400">
              Powered by{" "}
              <span className="font-medium text-[#2D5A3D]">Groq AI</span> · GreenMarket EcoGuide
            </p>
          </div>
        </div>
      )}
    </>
  );
}
