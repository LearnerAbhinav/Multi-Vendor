import Link from "next/link";
import { Mail, MapPin, Clock } from "lucide-react";

export const metadata = { title: "Contact Us" };

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-14 space-y-8">
      <header className="space-y-3">
        <p className="text-xs font-bold uppercase tracking-wider text-[#2D5A3D]">
          Get in Touch
        </p>
        <h1 className="text-3xl font-extrabold text-stone-900 tracking-tight">
          Contact GreenMarket
        </h1>
        <p className="text-sm text-stone-600 leading-relaxed">
          Questions about an order, vendor onboarding, or product disclosures? Reach out using the details below.
        </p>
      </header>

      <div className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 space-y-5">
        <div className="flex items-start gap-3">
          <Mail className="h-5 w-5 text-[#2D5A3D] mt-0.5" />
          <div>
            <h2 className="text-sm font-bold text-stone-900">Support Email</h2>
            <p className="text-sm text-stone-600">support@greenmarket.local</p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <Clock className="h-5 w-5 text-[#2D5A3D] mt-0.5" />
          <div>
            <h2 className="text-sm font-bold text-stone-900">Support Hours</h2>
            <p className="text-sm text-stone-600">Monday &ndash; Saturday, 9:30 AM &ndash; 6:30 PM IST</p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <MapPin className="h-5 w-5 text-[#2D5A3D] mt-0.5" />
          <div>
            <h2 className="text-sm font-bold text-stone-900">Marketplace Operations</h2>
            <p className="text-sm text-stone-600">Bengaluru, Karnataka, India</p>
          </div>
        </div>
      </div>

      <p className="text-xs text-stone-500">
        Looking for quick answers? Visit the{" "}
        <Link href="/help" className="text-[#B85D3B] font-semibold hover:underline">
          Help Center
        </Link>
        .
      </p>
    </div>
  );
}
