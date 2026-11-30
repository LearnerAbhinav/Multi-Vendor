import Link from "next/link";

export const metadata = { title: "Help Center" };

const faqs = [
  {
    q: "How does AI search work on GreenMarket?",
    a: "When you type a natural-language request such as 'plastic-free lunch containers under ₹1,000', our server converts your query into structured filters (category, price ceiling, materials) and queries our live database. AI never invents products or prices.",
  },
  {
    q: "Are all sustainability claims verified?",
    a: "Vendors provide material, origin, and packaging details for every product. Listings reviewed by platform administrators carry a 'Verified' badge. Other disclosures are clearly marked as vendor-provided.",
  },
  {
    q: "How do I become a vendor?",
    a: "Sign in or create an account, then submit your store details and sustainability statement through the Vendor Application page.",
  },
  {
    q: "Who can leave a product review?",
    a: "Customers who have purchased a product can submit a verified review from the product detail page or their order history.",
  },
];

export default function HelpPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <header className="space-y-3">
        <p className="text-xs font-bold uppercase tracking-wider text-[#2D5A3D]">
          Support
        </p>
        <h1 className="text-3xl font-extrabold text-stone-900 tracking-tight">
          Help Center &amp; FAQ
        </h1>
        <p className="text-sm text-stone-600">
          Answers to common questions about shopping, AI search, and selling on GreenMarket.
        </p>
      </header>

      <div className="space-y-4">
        {faqs.map((item) => (
          <div key={item.q} className="bg-white rounded-2xl border border-stone-200 p-6 space-y-2">
            <h2 className="font-bold text-stone-900 text-base">{item.q}</h2>
            <p className="text-sm text-stone-600 leading-relaxed">{item.a}</p>
          </div>
        ))}
      </div>

      <p className="text-sm text-stone-600">
        Still need help?{" "}
        <Link href="/contact" className="font-semibold text-[#B85D3B] hover:underline">
          Contact our support team &rarr;
        </Link>
      </p>
    </div>
  );
}
