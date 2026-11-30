import Link from "next/link";
import { CheckCircle2, FileCheck, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Sustainability Standards" };

export default function SustainabilityPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <header className="space-y-4">
        <p className="text-xs font-bold uppercase tracking-wider text-[#2D5A3D]">
          Sustainability &amp; Verification
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-stone-900 tracking-tight">
          Clear disclosures without greenwashing.
        </h1>
        <p className="text-base text-stone-600 leading-relaxed">
          GreenMarket requires structured sustainability metadata on every product listing so shoppers can inspect materials, packaging, origin, and third-party certifications before purchasing.
        </p>
      </header>

      <div className="space-y-4">
        <div className="bg-white rounded-2xl border border-stone-200 p-6 flex gap-4">
          <FileCheck className="h-6 w-6 text-[#2D5A3D] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h2 className="font-bold text-stone-900">Structured Material &amp; Packaging Fields</h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              Each product includes vendor-provided details on primary materials, packaging type (such as plastic-free paper or kraft mailers), and country or region of origin.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 p-6 flex gap-4">
          <CheckCircle2 className="h-6 w-6 text-[#2D5A3D] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h2 className="font-bold text-stone-900">Admin Verification Status</h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              Listings marked as &ldquo;Verified&rdquo; have had their submitted sustainability details reviewed by platform administrators. Unreviewed claims remain clearly labeled as vendor-provided.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 p-6 flex gap-4">
          <ShieldAlert className="h-6 w-6 text-[#B85D3B] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h2 className="font-bold text-stone-900">Strict AI Boundaries</h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              Our vendor description assistant only rewrites facts entered by the vendor. It is prohibited from inventing certifications, carbon-offset numbers, or environmental claims.
            </p>
          </div>
        </div>
      </div>

      <div>
        <Link href="/products">
          <Button>Browse Verified Products</Button>
        </Link>
      </div>
    </div>
  );
}
