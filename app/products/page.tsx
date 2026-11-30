"use client";

import { useState, useEffect, useCallback } from "react";
import ProductCard from "@/components/products/ProductCard";
import AISearchBar from "@/components/search/AISearchBar";
import { Spinner } from "@/components/ui/index";
import { Button } from "@/components/ui/button";
import CategoryIcon from "@/components/ui/CategoryIcon";
import { useSearchParams, useRouter } from "next/navigation";
import { Filter, SlidersHorizontal, X, Sparkles, RefreshCcw } from "lucide-react";

type Product = {
  id: string;
  name: string;
  slug: string;
  shortDescription?: string;
  price: number;
  compareAtPrice?: number;
  images: { url: string; alt?: string }[];
  vendor: { storeName: string; slug: string };
  category: { name: string; slug: string };
  sustainability?: { certifications: string[]; adminVerified: boolean };
  inventory?: { quantity: number; reservedQuantity: number; allowBackorder: boolean };
  avgRating?: number;
  reviewCount: number;
  inStock?: boolean;
};

type Pagination = { page: number; limit: number; total: number; pages: number };

const CATEGORIES = [
  { slug: "kitchen-dining", name: "Kitchen & Dining" },
  { slug: "food-beverages", name: "Food & Beverages" },
  { slug: "clothing-apparel", name: "Clothing & Apparel" },
  { slug: "personal-care", name: "Personal Care" },
  { slug: "home-living", name: "Home & Living" },
  { slug: "garden-outdoor", name: "Garden & Outdoor" },
  { slug: "baby-kids", name: "Baby & Kids" },
  { slug: "stationery-office", name: "Stationery & Office" },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest Arrivals" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "rating", label: "Top Customer Rated" },
];

export default function ProductsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [aiResults, setAiResults] = useState<{ explanation: string } | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams(searchParams.toString());
      const res = await fetch(`/api/products?${params.toString()}`);
      const data = await res.json() as { products: Product[]; pagination: Pagination };
      setProducts(data.products ?? []);
      setPagination(data.pagination);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  useEffect(() => {
    if (searchParams.get("aiSearch")) {
      // Handled via onResults
    } else {
      void fetchProducts();
    }
  }, [fetchProducts, searchParams]);

  function updateParam(key: string, value: string | null) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    params.delete("page");
    router.push(`/products?${params.toString()}`);
  }

  function handleAIResults(prods: unknown[], _filters: unknown, explanation: string) {
    setProducts(prods as Product[]);
    setAiResults({ explanation });
    setLoading(false);
  }

  const currentCategory = searchParams.get("category") ?? "";
  const currentSort = searchParams.get("sortBy") ?? "newest";
  const currentPage = parseInt(searchParams.get("page") ?? "1");
  const searchQuery = searchParams.get("q") ?? "";

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 text-stone-900">
      {/* Header and Search */}
      <div className="mb-8 space-y-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
            Sustainable Marketplace Catalog
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            Discover verified eco-conscious goods with transparent environmental disclosures.
          </p>
        </div>

        <AISearchBar onResults={handleAIResults} />

        {/* Active AI search pill */}
        {aiResults && (
          <div className="flex items-center justify-between gap-3 text-sm text-[#2D5A3D] bg-[#EEF4F0] border border-[#C8DCD0] rounded-xl px-4 py-2.5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#2D5A3D] flex-shrink-0" />
              <span>
                <strong>AI Filtered Search:</strong> {aiResults.explanation}
              </span>
            </div>
            <button
              onClick={() => {
                setAiResults(null);
                void fetchProducts();
              }}
              className="text-[#2D5A3D] hover:text-stone-900 font-semibold text-xs flex items-center gap-1"
            >
              <RefreshCcw className="h-3 w-3" /> Reset
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Filters */}
        <aside
          className={`${
            sidebarOpen ? "block" : "hidden"
          } lg:block w-full lg:w-64 flex-shrink-0`}
        >
          <div className="sticky top-20 space-y-6 bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-stone-900 text-sm flex items-center gap-2">
                <Filter className="h-4 w-4 text-[#2D5A3D]" />
                Filter by Category
              </h2>
              {currentCategory && (
                <button
                  onClick={() => updateParam("category", null)}
                  className="text-xs font-medium text-[#B85D3B] hover:underline"
                >
                  Reset
                </button>
              )}
            </div>

            <div className="space-y-1">
              <button
                onClick={() => updateParam("category", null)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  !currentCategory
                    ? "bg-stone-900 text-white shadow-xs"
                    : "text-stone-700 hover:bg-stone-100"
                }`}
              >
                <span>All Products</span>
              </button>
              {CATEGORIES.map((cat) => {
                const isSelected = currentCategory === cat.slug;
                return (
                  <button
                    key={cat.slug}
                    onClick={() => updateParam("category", cat.slug)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors text-left ${
                      isSelected
                        ? "bg-[#EEF4F0] text-[#2D5A3D] font-bold"
                        : "text-stone-700 hover:bg-stone-100"
                    }`}
                  >
                    <CategoryIcon slug={cat.slug} className={`h-4 w-4 ${isSelected ? "text-[#2D5A3D]" : "text-stone-400"}`} />
                    <span className="truncate">{cat.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Price Filter */}
            <div className="pt-4 border-t border-stone-200 space-y-3">
              <h3 className="font-bold text-stone-900 text-xs">Price Range (₹)</h3>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  className="w-full h-9 px-2.5 text-xs bg-white text-stone-900 placeholder:text-stone-400 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2D5A3D]"
                  defaultValue={searchParams.get("minPrice") ?? ""}
                  onBlur={(e) => updateParam("minPrice", e.target.value || null)}
                />
                <span className="text-stone-400 text-xs">-</span>
                <input
                  type="number"
                  placeholder="Max"
                  className="w-full h-9 px-2.5 text-xs bg-white text-stone-900 placeholder:text-stone-400 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2D5A3D]"
                  defaultValue={searchParams.get("maxPrice") ?? ""}
                  onBlur={(e) => updateParam("maxPrice", e.target.value || null)}
                />
              </div>
            </div>
          </div>
        </aside>

        {/* Main Products Grid */}
        <div className="flex-1 min-w-0">
          {/* Controls toolbar */}
          <div className="flex items-center justify-between mb-6 pb-3 border-b border-stone-200">
            <div className="flex items-center gap-3">
              <button
                className="lg:hidden flex items-center gap-1.5 text-xs font-medium text-stone-700 bg-white border border-stone-300 rounded-lg px-3 py-1.5"
                onClick={() => setSidebarOpen((o) => !o)}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Categories & Filters
              </button>
              {pagination && (
                <span className="text-xs text-stone-600 font-medium">
                  Showing {products.length} of {pagination.total} listings
                  {searchQuery ? ` for "${searchQuery}"` : ""}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="sort-select" className="sr-only">Sort by</label>
              <select
                id="sort-select"
                value={currentSort}
                onChange={(e) => updateParam("sortBy", e.target.value)}
                className="text-xs font-medium text-stone-900 border border-stone-300 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2D5A3D] bg-white shadow-xs"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-24 space-y-3">
              <Spinner className="h-8 w-8 text-[#2D5A3D]" />
              <p className="text-xs text-stone-600 font-medium">Loading catalog items…</p>
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-24 bg-white rounded-2xl border border-stone-200 p-8 shadow-xs">
              <Filter className="mx-auto h-12 w-12 text-stone-300 mb-3" />
              <h3 className="text-base font-bold text-stone-900 mb-1">No products match your criteria</h3>
              <p className="text-xs text-stone-600 mb-6 max-w-sm mx-auto">
                Try widening your price range or exploring other sustainable categories.
              </p>
              <Button variant="outline" size="sm" onClick={() => router.push("/products")}>
                Reset all filters
              </Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((p) => (
                  <ProductCard
                    key={p.id}
                    id={p.id}
                    name={p.name}
                    slug={p.slug}
                    shortDescription={p.shortDescription}
                    price={p.price}
                    compareAtPrice={p.compareAtPrice}
                    image={p.images?.[0] ?? null}
                    vendor={p.vendor}
                    category={p.category}
                    certifications={p.sustainability?.certifications}
                    avgRating={p.avgRating}
                    reviewCount={p.reviewCount}
                    inStock={p.inStock}
                    adminVerified={p.sustainability?.adminVerified}
                  />
                ))}
              </div>

              {/* Pagination */}
              {pagination && pagination.pages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage <= 1}
                    onClick={() => updateParam("page", String(currentPage - 1))}
                  >
                    Previous
                  </Button>
                  <span className="text-xs font-medium text-gray-600">
                    Page {currentPage} of {pagination.pages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage >= pagination.pages}
                    onClick={() => updateParam("page", String(currentPage + 1))}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
