import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Vendor Guidelines" };

export default function VendorGuidelinesPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-14 space-y-8">
      <header className="space-y-3">
        <p className="text-xs font-bold uppercase tracking-wider text-[#2D5A3D]">
          For Sellers
        </p>
        <h1 className="text-3xl font-extrabold text-stone-900 tracking-tight">
          Vendor Guidelines &amp; Listing Standards
        </h1>
        <p className="text-base text-stone-600 leading-relaxed">
          To keep GreenMarket trustworthy for shoppers, all vendors agree to provide accurate product information and factual sustainability disclosures.
        </p>
      </header>

      <div className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 space-y-6 text-sm text-stone-700 leading-relaxed">
        <section className="space-y-2">
          <h2 className="font-bold text-stone-900 text-base">1. Accurate Materials &amp; Origin</h2>
          <p>
            List exact materials (e.g., 304 food-grade stainless steel, GOTS-certified organic cotton, Moso bamboo) and the actual city or region of manufacture.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="font-bold text-stone-900 text-base">2. Honest Certifications</h2>
          <p>
            Only list third-party certifications (such as GOTS, FSC, Fair Trade, or India Organic) that your business or product actively holds.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="font-bold text-stone-900 text-base">3. Packaging &amp; Fulfillment</h2>
          <p>
            Use plastic-free, recyclable, or compostable shipping materials whenever possible and state your packaging details clearly on each listing.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="font-bold text-stone-900 text-base">4. Reviewing AI-Drafted Copy</h2>
          <p>
            When using the AI Description Assistant, review the generated text before publishing to confirm every statement matches your product facts.
          </p>
        </section>
      </div>

      <div className="flex gap-3">
        <Link href="/vendor/apply">
          <Button className="bg-[#B85D3B] hover:bg-[#9E4C2E] text-white">Apply to Sell</Button>
        </Link>
        <Link href="/vendor">
          <Button variant="outline">Vendor Dashboard</Button>
        </Link>
      </div>
    </div>
  );
}
