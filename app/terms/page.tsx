export const metadata = { title: "Terms of Service" };

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-14 space-y-6">
      <header className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-[#2D5A3D]">Legal</p>
        <h1 className="text-3xl font-extrabold text-stone-900 tracking-tight">Terms of Service</h1>
      </header>

      <div className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 space-y-5 text-sm text-stone-700 leading-relaxed">
        <section className="space-y-1.5">
          <h2 className="font-bold text-stone-900">1. Marketplace Role</h2>
          <p>
            GreenMarket operates as a multi-vendor marketplace connecting buyers with independent sellers. Vendors are responsible for accurate product descriptions, pricing, inventory, and fulfillment.
          </p>
        </section>
        <section className="space-y-1.5">
          <h2 className="font-bold text-stone-900">2. Sustainability Disclosures</h2>
          <p>
            Environmental and material disclosures are provided by vendors unless explicitly marked as administrator-verified.
          </p>
        </section>
        <section className="space-y-1.5">
          <h2 className="font-bold text-stone-900">3. Acceptable Use</h2>
          <p>
            Users and vendors must provide accurate information and refrain from posting misleading claims, spam, or unauthorized content.
          </p>
        </section>
      </div>
    </div>
  );
}
