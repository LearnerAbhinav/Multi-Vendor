import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Careers" };

export default function CareersPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-14 space-y-8">
      <header className="space-y-3">
        <p className="text-xs font-bold uppercase tracking-wider text-[#2D5A3D]">
          Careers at GreenMarket
        </p>
        <h1 className="text-3xl font-extrabold text-stone-900 tracking-tight">
          Build tools for honest sustainable commerce.
        </h1>
        <p className="text-base text-stone-600 leading-relaxed">
          GreenMarket is currently a capstone showcase project. We welcome feedback from designers, engineers, and sustainable craft makers interested in transparent e-commerce.
        </p>
      </header>

      <div className="bg-white rounded-2xl border border-stone-200 p-6 space-y-3">
        <h2 className="font-bold text-stone-900">No open roles listed right now</h2>
        <p className="text-sm text-stone-600 leading-relaxed">
          If you are an artisan or eco-conscious brand looking to list products on the platform, you can submit a vendor application directly.
        </p>
        <div className="pt-2 flex gap-3">
          <Link href="/vendor/apply">
            <Button className="bg-[#B85D3B] hover:bg-[#9E4C2E] text-white">Apply as a Vendor</Button>
          </Link>
          <Link href="/contact">
            <Button variant="outline">Contact Us</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
