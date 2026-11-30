"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Runtime Error Caught by Error Boundary:", error);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16 bg-[#FAF7F2]">
      <div className="max-w-md w-full text-center">
        <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-amber-50 flex items-center justify-center text-amber-600">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <p className="text-sm font-semibold uppercase tracking-wider text-[#B85D3B] mb-2">
          Something went wrong
        </p>
        <h1 className="text-3xl font-bold text-stone-900 tracking-tight mb-3">
          Unexpected Error
        </h1>
        <p className="text-stone-600 mb-8 leading-relaxed">
          We encountered an unexpected error while loading this page. You can try refreshing the page or head back to the marketplace.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={() => reset()}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#B85D3B] text-white font-medium hover:bg-[#9E4C2E] transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Try Again
          </button>
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-stone-300 bg-white text-stone-700 font-medium hover:bg-stone-50 transition-colors"
          >
            <Home className="w-4 h-4" />
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}
