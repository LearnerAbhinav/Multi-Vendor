export const metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-14 space-y-6">
      <header className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-[#2D5A3D]">Legal</p>
        <h1 className="text-3xl font-extrabold text-stone-900 tracking-tight">Privacy Policy</h1>
      </header>

      <div className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 space-y-5 text-sm text-stone-700 leading-relaxed">
        <section className="space-y-1.5">
          <h2 className="font-bold text-stone-900">1. Account &amp; Order Information</h2>
          <p>
            GreenMarket collects only the account details, shipping addresses, and order records needed to authenticate users, fulfill orders, and support vendor operations.
          </p>
        </section>
        <section className="space-y-1.5">
          <h2 className="font-bold text-stone-900">2. Search &amp; AI Requests</h2>
          <p>
            Natural-language search queries are processed server-side to generate structured catalog filters. API credentials are never exposed to client browsers.
          </p>
        </section>
        <section className="space-y-1.5">
          <h2 className="font-bold text-stone-900">3. Data Access &amp; Control</h2>
          <p>
            You can view and update your saved addresses and profile information at any time from your account profile page.
          </p>
        </section>
      </div>
    </div>
  );
}
