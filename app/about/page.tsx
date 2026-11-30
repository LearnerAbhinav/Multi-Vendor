import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ShieldCheck, Sparkles, Store } from "lucide-react";

export const metadata = { title: "About Us" };

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <header className="space-y-4">
        <p className="text-xs font-bold uppercase tracking-wider text-[#2D5A3D]">
          About GreenMarket
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-stone-900 tracking-tight">
          A transparent marketplace for sustainable everyday goods.
        </h1>
        <p className="text-base text-stone-600 leading-relaxed">
          GreenMarket connects shoppers in India with independent artisans, workshops, and eco-conscious makers. Every listing pairs structured material, packaging, and origin disclosures with natural-language search so buyers can evaluate products on facts rather than vague labels.
        </p>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border border-stone-200 p-6 space-y-2">
          <Store className="h-5 w-5 text-[#2D5A3D]" />
          <h2 className="font-bold text-stone-900 text-base">Direct from Makers</h2>
          <p className="text-sm text-stone-600 leading-relaxed">
            Independent vendors manage their own storefront profiles, inventory, and fulfillment directly.
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-stone-200 p-6 space-y-2">
          <ShieldCheck className="h-5 w-5 text-[#2D5A3D]" />
          <h2 className="font-bold text-stone-900 text-base">Fact-First Listings</h2>
          <p className="text-sm text-stone-600 leading-relaxed">
            Vendors specify materials, packaging, and origin fields explicitly. Unverified claims are never presented as certified facts.
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-stone-200 p-6 space-y-2">
          <Sparkles className="h-5 w-5 text-[#B85D3B]" />
          <h2 className="font-bold text-stone-900 text-base">Guardrailed AI</h2>
          <p className="text-sm text-stone-600 leading-relaxed">
            Natural-language queries are translated into database filters, returning only real catalog items.
          </p>
        </div>
      </section>

      <div className="flex flex-wrap gap-3 pt-2">
        <Link href="/products">
          <Button className="bg-[#B85D3B] hover:bg-[#9E4C2E] text-white">
            Explore Catalog
          </Button>
        </Link>
        <Link href="/vendors">
          <Button variant="outline">Browse Vendors</Button>
        </Link>
      </div>
    </div>
  );
}
