"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Sparkles, X, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert } from "@/components/ui/index";

interface SearchFilters {
  query?: string;
  categorySlug?: string;
  minPrice?: number;
  maxPrice?: number;
  materials?: string[];
  sortBy?: string;
}

interface AISearchProps {
  onResults?: (products: unknown[], filters: SearchFilters, explanation: string) => void;
  compact?: boolean;
}

export default function AISearchBar({ onResults, compact }: AISearchProps) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lastExplanation, setLastExplanation] = useState("");
  const [showExplanation, setShowExplanation] = useState(false);
  const router = useRouter();

  async function handleAISearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim() || query.trim().length < 3) return;

    setLoading(true);
    setError("");
    setLastExplanation("");

    try {
      const res = await fetch("/api/ai/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: query.trim() }),
      });

      if (!res.ok) {
        const data = await res.json() as { error?: string };
        throw new Error(data.error ?? "Search failed");
      }

      const data = await res.json() as {
        products: unknown[];
        filters: SearchFilters;
        explanation: string;
      };

      setLastExplanation(data.explanation);
      setShowExplanation(true);

      if (onResults) {
        onResults(data.products, data.filters, data.explanation);
      } else {
        // Navigate to products page with search params
        const params = new URLSearchParams();
        if (data.filters.query) params.set("q", data.filters.query);
        if (data.filters.categorySlug) params.set("category", data.filters.categorySlug);
        if (data.filters.minPrice) params.set("minPrice", String(data.filters.minPrice));
        if (data.filters.maxPrice) params.set("maxPrice", String(data.filters.maxPrice));
        if (data.filters.sortBy) params.set("sortBy", data.filters.sortBy);
        router.push(`/products?${params.toString()}&aiSearch=1`);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Search failed";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  function handleKeywordSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    router.push(`/products?q=${encodeURIComponent(query.trim())}`);
  }

  return (
    <div className="w-full">
      <form onSubmit={handleAISearch} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              compact
                ? "Search products..."
                : 'Try "plastic-free lunch containers under ₹1,000"'
            }
            className="w-full pl-9 pr-4 h-11 rounded-xl border border-stone-300 bg-white text-stone-900 placeholder:text-stone-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D5A3D] focus:border-transparent shadow-xs"
            aria-label="Search products"
          />
          {query && (
            <button
              type="button"
              onClick={() => { setQuery(""); setLastExplanation(""); }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <Button type="submit" loading={loading} className="h-11 px-4 flex items-center gap-1.5 rounded-xl bg-[#B85D3B] hover:bg-[#9E4C2E] text-white">
          <Sparkles className="h-4 w-4" />
          <span className="hidden sm:inline">AI Search</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          onClick={handleKeywordSearch}
          disabled={!query.trim()}
          className="h-11 rounded-xl border-stone-300 text-stone-700 hover:bg-stone-100"
        >
          <Search className="h-4 w-4 sm:mr-1.5" />
          <span className="hidden sm:inline">Keyword</span>
        </Button>
      </form>

      {error && (
        <Alert variant="error" className="mt-3 text-sm">
          {error}
        </Alert>
      )}

      {showExplanation && lastExplanation && (
        <div className="mt-3 flex items-start gap-2 rounded-xl bg-[#EEF4F0] border border-[#C8DCD0] p-3 text-sm text-[#2D5A3D]">
          <Info className="h-4 w-4 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <span className="font-semibold">AI understood:</span> {lastExplanation}
          </div>
          <button
            onClick={() => setShowExplanation(false)}
            className="text-[#2D5A3D] hover:text-stone-900"
            aria-label="Dismiss AI explanation"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {!compact && (
        <p className="mt-2 text-xs text-stone-500">
          <Sparkles className="inline h-3 w-3 text-[#B85D3B] mr-1" />
          AI search converts natural language to filters. Results are real products from our database — AI never invents products or prices.
        </p>
      )}
    </div>
  );
}
