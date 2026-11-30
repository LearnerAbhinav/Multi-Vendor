"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Leaf,
  X,
  Send,
  Loader2,
  ShoppingCart,
  ExternalLink,
  Check,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";

export interface ChatProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice: number | null;
  image: string | null;
  vendorName: string;
  categoryName: string;
  certifications: string[];
  inStock: boolean;
}

interface Message {
  role: "user" | "assistant";
  content: string;
  products?: ChatProduct[];
}

type CartButtonState = "idle" | "adding" | "added" | "error";

const STARTER_PROMPTS = [
  "Plastic-free kitchen items",
  "Eco gifts under ₹500",
  "GOTS certified products",
];

const WELCOME_MESSAGE: Message = {
  role: "assistant",
  content:
    "Hi! I'm **EcoGuide** 🌿, your AI shopping agent on GreenMarket.\n\nTell me what you're looking for — I can recommend real verified products from our store, explain eco-certifications, and help you add items straight to your cart!",
};

/** Render markdown-ish text: **bold**, [text](url), newlines */
function renderContent(text: string, onNavigate: () => void) {
  const parts = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\)|\n)/g);
  return parts.map((part, i) => {
    if (part === "\n") return <br key={i} />;
    const bold = part.match(/^\*\*(.+)\*\*$/);
    if (bold) return <strong key={i}>{bold[1]}</strong>;
    const link = part.match(/^\[(.+)\]\((.+)\)$/);
    if (link) {
      const href = link[2];
      const isExternal = href.startsWith("http");
      if (isExternal) {
        return (
          <a
            key={i}
            href={href}
            className="underline text-[#2D5A3D] hover:text-[#1a3a26]"
            target="_blank"
            rel="noopener noreferrer"
          >
            {link[1]}
          </a>
        );
      }
      return (
        <Link
          key={i}
          href={href}
          onClick={onNavigate}
          className="underline font-medium text-[#2D5A3D] hover:text-[#1a3a26]"
        >
          {link[1]}
        </Link>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

export default function AIChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [cartStatus, setCartStatus] = useState<Record<string, CartButtonState>>({});
  const [cartError, setCartError] = useState<Record<string, string>>({});

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { data: session } = useSession();
  const router = useRouter();

  /* Auto-scroll to latest message */
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  /* Focus input and initialize welcome message when opened */
  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
      if (messages.length === 0) {
        setMessages([WELCOME_MESSAGE]);
      }
    }
  }, [isOpen, messages.length]);

  const sendMessage = useCallback(
    async (overrideText?: string) => {
      const text = (overrideText ?? input).trim();
      if (!text || loading) return;

      const userMsg: Message = { role: "user", content: text };
      const updatedMessages = [...messages, userMsg];
      setMessages(updatedMessages);
      if (overrideText === undefined) {
        setInput("");
      }
      setLoading(true);

      try {
        const payloadMessages = updatedMessages
          .filter((m) => m !== WELCOME_MESSAGE)
          .map(({ role, content }) => ({ role, content }));

        const res = await fetch("/api/ai/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: payloadMessages }),
        });

        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as {
          reply?: string;
          products?: ChatProduct[];
          error?: string;
        };
        const reply =
          data.reply ?? "Sorry, I couldn't get a response. Please try again.";
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: reply,
            products: Array.isArray(data.products) ? data.products : [],
          },
        ]);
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
    },
    [input, loading, messages]
  );

  const handleAddToCart = useCallback(
    async (product: ChatProduct) => {
      if (!product.inStock) return;

      if (!session?.user) {
        setIsOpen(false);
        router.push(
          `/auth/login?callbackUrl=${encodeURIComponent(`/products/${product.slug}`)}`
        );
        return;
      }

      setCartStatus((prev) => ({ ...prev, [product.id]: "adding" }));
      setCartError((prev) => {
        const next = { ...prev };
        delete next[product.id];
        return next;
      });

      try {
        const res = await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId: product.id, quantity: 1 }),
        });

        const data = (await res.json()) as { error?: string };
        if (!res.ok) {
          setCartStatus((prev) => ({ ...prev, [product.id]: "error" }));
          setCartError((prev) => ({
            ...prev,
            [product.id]: data.error ?? "Could not add to cart",
          }));
          setTimeout(() => {
            setCartStatus((prev) => ({ ...prev, [product.id]: "idle" }));
          }, 3000);
          return;
        }

        setCartStatus((prev) => ({ ...prev, [product.id]: "added" }));
      } catch {
        setCartStatus((prev) => ({ ...prev, [product.id]: "error" }));
        setCartError((prev) => ({
          ...prev,
          [product.id]: "Network error adding item",
        }));
        setTimeout(() => {
          setCartStatus((prev) => ({ ...prev, [product.id]: "idle" }));
        }, 3000);
      }
    },
    [router, session]
  );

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
          className="fixed bottom-20 right-6 z-50 w-[380px] sm:w-[400px] max-w-[calc(100vw-2rem)]
                     flex flex-col rounded-2xl shadow-2xl border border-stone-200
                     bg-white overflow-hidden"
          style={{ maxHeight: "560px" }}
        >
          {/* Header */}
          <div className="flex items-center gap-3 px-4 py-3 bg-[#2D5A3D] text-white shrink-0">
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-white/20">
              <Leaf className="h-4 w-4" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-sm leading-tight">EcoGuide AI</p>
              <p className="text-xs text-white/75">
                Live shopping agent · Instant product finder
              </p>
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
          <div
            className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FAF7F2]"
            style={{ minHeight: 0 }}
          >
            {messages.map((msg, idx) => (
              <div key={idx} className="space-y-2">
                <div
                  className={`flex ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  {msg.role === "assistant" && (
                    <div className="flex items-end gap-2 max-w-[90%]">
                      <div className="w-6 h-6 rounded-full bg-[#2D5A3D] flex items-center justify-center shrink-0 mb-1">
                        <Leaf className="h-3 w-3 text-white" />
                      </div>
                      <div className="rounded-2xl rounded-bl-sm px-3 py-2 text-sm bg-[#EEF4F0] text-stone-900 shadow-sm">
                        {renderContent(msg.content, () => setIsOpen(false))}
                      </div>
                    </div>
                  )}
                  {msg.role === "user" && (
                    <div className="max-w-[85%] rounded-2xl rounded-br-sm px-3 py-2 text-sm bg-[#B85D3B] text-white shadow-sm">
                      {msg.content}
                    </div>
                  )}
                </div>

                {/* Starter prompt pills after welcome message */}
                {idx === 0 &&
                  messages.length === 1 &&
                  !loading &&
                  msg.role === "assistant" && (
                    <div className="pl-8 flex flex-wrap gap-1.5">
                      {STARTER_PROMPTS.map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          onClick={() => sendMessage(prompt)}
                          className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-full
                                     bg-white border border-[#C8DCD0] text-[#2D5A3D] hover:bg-[#EEF4F0]
                                     transition-colors shadow-2xs"
                        >
                          <Sparkles className="h-3 w-3 shrink-0" />
                          <span>{prompt}</span>
                        </button>
                      ))}
                    </div>
                  )}

                {/* Recommended real product cards */}
                {msg.role === "assistant" &&
                  msg.products &&
                  msg.products.length > 0 && (
                    <div className="pl-8 space-y-2">
                      {msg.products.map((product) => {
                        const btnState = cartStatus[product.id] ?? "idle";
                        const errText = cartError[product.id];
                        const cert = product.certifications[0];

                        return (
                          <div
                            key={product.id}
                            className="rounded-xl border border-stone-200 bg-white p-2.5 shadow-sm hover:border-[#C8DCD0] transition-colors"
                          >
                            <div className="flex gap-2.5">
                              <Link
                                href={`/products/${product.slug}`}
                                onClick={() => setIsOpen(false)}
                                className="shrink-0"
                              >
                                {product.image ? (
                                  <img
                                    src={product.image}
                                    alt={product.name}
                                    className="w-14 h-14 rounded-lg object-cover bg-[#F4EFE6] border border-stone-200"
                                  />
                                ) : (
                                  <div className="w-14 h-14 rounded-lg bg-[#EEF4F0] border border-[#C8DCD0] flex items-center justify-center text-[#2D5A3D]">
                                    <Leaf className="h-5 w-5" />
                                  </div>
                                )}
                              </Link>

                              <div className="min-w-0 flex-1">
                                <Link
                                  href={`/products/${product.slug}`}
                                  onClick={() => setIsOpen(false)}
                                  className="block text-xs font-semibold text-stone-900 hover:text-[#2D5A3D] leading-snug line-clamp-2"
                                >
                                  {product.name}
                                </Link>

                                <div className="mt-0.5 flex items-center gap-1.5 flex-wrap">
                                  <span className="text-[11px] text-stone-500 truncate max-w-[130px]">
                                    {product.vendorName}
                                  </span>
                                  {cert && (
                                    <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-[#EEF4F0] text-[#2D5A3D] border border-[#C8DCD0]">
                                      {cert}
                                    </span>
                                  )}
                                </div>

                                <div className="mt-1 flex items-baseline gap-1.5">
                                  <span className="text-sm font-bold text-stone-900">
                                    {formatPrice(product.price)}
                                  </span>
                                  {product.compareAtPrice &&
                                    product.compareAtPrice > product.price && (
                                      <span className="text-[11px] text-stone-400 line-through">
                                        {formatPrice(product.compareAtPrice)}
                                      </span>
                                    )}
                                </div>
                              </div>
                            </div>

                            {/* Card Actions */}
                            <div className="mt-2 pt-2 border-t border-stone-100 flex items-center gap-2">
                              <Link
                                href={`/products/${product.slug}`}
                                onClick={() => setIsOpen(false)}
                                className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg
                                           border border-stone-200 bg-[#FAF7F2] text-stone-700 hover:bg-[#F4EFE6]
                                           text-xs font-medium transition-colors"
                              >
                                <span>View &amp; Buy</span>
                                <ExternalLink className="h-3 w-3" />
                              </Link>

                              {!product.inStock ? (
                                <button
                                  type="button"
                                  disabled
                                  className="flex-1 inline-flex items-center justify-center px-2.5 py-1.5 rounded-lg
                                             bg-stone-200 text-stone-500 text-xs font-medium cursor-not-allowed"
                                >
                                  Out of Stock
                                </button>
                              ) : btnState === "added" ? (
                                <Link
                                  href="/customer/cart"
                                  onClick={() => setIsOpen(false)}
                                  className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg
                                             bg-[#2D5A3D] text-white hover:bg-[#1a3a26]
                                             text-xs font-semibold transition-colors"
                                >
                                  <Check className="h-3 w-3" />
                                  <span>In Cart · Checkout</span>
                                  <ArrowRight className="h-3 w-3" />
                                </Link>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleAddToCart(product)}
                                  disabled={btnState === "adding"}
                                  className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg
                                             bg-[#B85D3B] text-white hover:bg-[#9E4C2E]
                                             text-xs font-semibold transition-colors disabled:opacity-60"
                                >
                                  {btnState === "adding" ? (
                                    <Loader2 className="h-3 w-3 animate-spin" />
                                  ) : (
                                    <ShoppingCart className="h-3 w-3" />
                                  )}
                                  <span>
                                    {btnState === "adding" ? "Adding…" : "Add to Cart"}
                                  </span>
                                </button>
                              )}
                            </div>

                            {btnState === "error" && errText && (
                              <p className="mt-1 text-[11px] text-red-600 text-center">
                                {errText}
                              </p>
                            )}
                          </div>
                        );
                      })}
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
              placeholder="Ask EcoGuide to find products…"
              disabled={loading}
              className="flex-1 text-sm bg-[#FAF7F2] border border-stone-200 rounded-full px-4 py-2
                         text-stone-900 placeholder:text-stone-400 outline-none
                         focus:border-[#2D5A3D] focus:ring-1 focus:ring-[#2D5A3D]
                         disabled:opacity-50 transition-colors"
            />
            <button
              onClick={() => sendMessage()}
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
              <span className="font-medium text-[#2D5A3D]">Groq AI</span> ·
              GreenMarket EcoGuide
            </p>
          </div>
        </div>
      )}
    </>
  );
}
