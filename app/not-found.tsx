import Link from "next/link";
import { Leaf, ArrowLeft, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16 bg-[#FAF7F2]">
      <div className="max-w-md w-full text-center">
        <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-[#EEF4F0] flex items-center justify-center text-[#2D5A3D]">
          <Leaf className="w-8 h-8" />
        </div>
        <p className="text-sm font-semibold uppercase tracking-wider text-[#B85D3B] mb-2">
          404 Error
        </p>
        <h1 className="text-3xl font-bold text-stone-900 tracking-tight mb-3">
          Page Not Found
        </h1>
        <p className="text-stone-600 mb-8 leading-relaxed">
          The page you are looking for doesn&apos;t exist or has been moved. Let&apos;s get you back to discovering sustainable goods.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#2D5A3D] text-white font-medium hover:bg-[#1a3a26] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
          <Link
            href="/products"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-stone-300 bg-white text-stone-700 font-medium hover:bg-stone-50 transition-colors"
          >
            <Search className="w-4 h-4" />
            Explore Products
          </Link>
        </div>
      </div>
    </div>
  );
}
