import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import AISearchBar from "@/components/search/AISearchBar";
import ProductCard from "@/components/products/ProductCard";
import { Button } from "@/components/ui/button";
import { Badge, StarRating } from "@/components/ui/index";
import CategoryIcon, { CATEGORY_VISUALS } from "@/components/ui/CategoryIcon";
import { formatPrice } from "@/lib/utils";
import {
  ArrowRight,
  ShieldCheck,
  Truck,
  Sparkles,
  Recycle,
  CheckCircle2,
  Store,
  FileCheck,
  Search,
  Cpu,
  Package,
  MapPin,
} from "lucide-react";

async function getHomePageData() {
  const [featuredProducts, categories, featuredVendors, totalVendors] = await Promise.all([
    prisma.product.findMany({
      where: { status: "ACTIVE", isFeatured: true, vendor: { status: "APPROVED" } },
      take: 8,
      orderBy: { createdAt: "desc" },
      include: {
        vendor: { select: { storeName: true, slug: true } },
        category: { select: { name: true, slug: true } },
        images: { where: { isPrimary: true }, take: 1 },
        sustainability: { select: { certifications: true, adminVerified: true } },
        inventory: true,
        reviews: { select: { rating: true } },
      },
    }),
    prisma.category.findMany({
      where: { isActive: true, parentId: null },
      orderBy: { sortOrder: "asc" },
      take: 8,
    }),
    prisma.vendorProfile.findMany({
      where: { status: "APPROVED" },
      take: 2,
      include: {
        products: {
          where: { status: "ACTIVE" },
          take: 3,
          select: { id: true, name: true, price: true, slug: true },
        },
      },
    }),
    prisma.vendorProfile.count({ where: { status: "APPROVED" } }),
  ]);

  return { featuredProducts, categories, featuredVendors, totalVendors };
}

const trustPillars = [
  {
    icon: FileCheck,
    title: "Documented Materials",
    desc: "Material origin, packaging type, and lifecycle details are explicitly listed for every product.",
  },
  {
    icon: Sparkles,
    title: "Guarded AI Search",
    desc: "Convert conversational searches into real database filters. AI never invents products or pricing.",
  },
  {
    icon: ShieldCheck,
    title: "Vetted Artisan Stores",
    desc: "Vendors submit sustainability statements and supporting certifications before onboarding.",
  },
  {
    icon: Truck,
    title: "Plastic-Free Dispatch",
    desc: "Orders above ₹500 ship free across India in recyclable paper and kraft cardboard packaging.",
  },
];

const howItWorks = [
  {
    step: "01",
    icon: FileCheck,
    title: "Structured Vendor Facts",
    desc: "Makers provide verifiable lifecycle facts: materials, packaging, origin, and certifications.",
  },
  {
    step: "02",
    icon: Search,
    title: "Natural-Language AI Search",
    desc: "Type queries like 'plastic-free containers under ₹1,000'. Our server translates them into catalog filters.",
  },
  {
    step: "03",
    icon: Cpu,
    title: "Anti-Greenwashing Guardrails",
    desc: "AI never invents products or environmental claims. Descriptions require vendor sign-off before publishing.",
  },
  {
    step: "04",
    icon: Package,
    title: "Direct Maker Fulfillment",
    desc: "Orders are fulfilled directly by verified sellers using compostable or recyclable packaging.",
  },
];

export default async function HomePage() {
  const { featuredProducts, categories, featuredVendors, totalVendors } = await getHomePageData();
  const heroProducts = featuredProducts.filter((p) => p.images[0]?.url).slice(0, 3);

  return (
    <div className="flex flex-col min-h-screen">
      {/* ─── Hero Section ──────────────────────────────────────────────────────── */}
      <section className="bg-[#F4EFE6] text-stone-900 border-b border-stone-200/90 py-10 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Column: Value Proposition, CTAs & AI Search */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#EEF4F0] px-3.5 py-1 text-xs font-semibold text-[#2D5A3D] border border-[#C8DCD0]">
                <span className="h-2 w-2 rounded-full bg-[#2D5A3D]" />
                Curated Sustainable Marketplace &bull; India
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-stone-900 leading-[1.12]">
                Everyday Craft for{" "}
                <span className="text-[#2D5A3D]">Conscious Living.</span>
              </h1>

              <p className="text-base sm:text-lg text-stone-600 max-w-xl leading-relaxed">
                Discover plastic-free kitchenware, organic cotton essentials, and zero-waste home goods sourced directly from{" "}
                {totalVendors > 0 ? `${totalVendors} verified` : "independent"} Indian eco-artisans.
              </p>

              {/* Primary Marketplace CTAs */}
              <div className="flex flex-wrap items-center gap-3">
                <Link href="/products">
                  <Button size="lg" className="bg-[#B85D3B] hover:bg-[#9E4C2E] text-white font-semibold shadow-xs">
                    Shop products
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/vendor/apply">
                  <Button size="lg" variant="outline" className="border-stone-300 bg-white text-stone-800 hover:bg-stone-100 font-semibold">
                    Sell on GreenMarket
                  </Button>
                </Link>
              </div>

              {/* Natural Language AI Search Stage */}
              <div className="bg-white rounded-2xl p-3.5 shadow-sm border border-stone-200/90 max-w-xl">
                <AISearchBar />
                <div className="mt-2.5 pt-2.5 border-t border-stone-100 flex flex-wrap items-center gap-1.5 text-xs text-stone-600">
                  <span className="font-semibold text-stone-800">Try:</span>
                  {[
                    { label: "Lunch containers < ₹1,000", q: "plastic-free lunch containers under ₹1,000" },
                    { label: "Bamboo toothbrushes", q: "bamboo toothbrushes" },
                    { label: "Organic cotton bags", q: "organic cotton produce bags" },
                    { label: "Seed paper notebooks", q: "seed paper notebook" },
                  ].map((chip) => (
                    <Link
                      key={chip.label}
                      href={`/products?q=${encodeURIComponent(chip.q)}`}
                      className="rounded-md bg-stone-100 hover:bg-stone-200 px-2.5 py-0.5 text-[11px] font-medium text-stone-700 transition-colors"
                    >
                      {chip.label}
                    </Link>
                  ))}
                </div>
              </div>

              {/* Trust Metric Badges */}
              <div className="pt-1 flex flex-wrap items-center gap-6 text-xs text-stone-600 font-medium">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#2D5A3D]" />
                  <span>Fact-Checked Disclosures</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Recycle className="h-4 w-4 text-[#2D5A3D]" />
                  <span>Plastic-Free Packing</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Store className="h-4 w-4 text-[#2D5A3D]" />
                  <span>Independent Indian Makers</span>
                </div>
              </div>
            </div>

            {/* Right Column: Curated Real Product Photography Grid */}
            <div className="lg:col-span-5">
              {heroProducts.length > 0 ? (
                <div className="grid grid-cols-2 gap-3.5">
                  {heroProducts[0] && (
                    <Link
                      href={`/products/${heroProducts[0].slug}`}
                      className="col-span-2 group relative rounded-2xl overflow-hidden border border-stone-200 bg-white shadow-sm hover:shadow-md transition-all"
                    >
                      <div className="relative aspect-[16/10] w-full bg-[#FAF7F2]">
                        <Image
                          src={heroProducts[0].images[0].url}
                          alt={heroProducts[0].images[0].alt ?? heroProducts[0].name}
                          fill
                          priority
                          className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
                          sizes="(max-width: 1024px) 100vw, 40vw"
                        />
                      </div>
                      <div className="p-3.5 flex items-center justify-between gap-2 bg-white border-t border-stone-100">
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold text-[#B85D3B] truncate">
                            {heroProducts[0].vendor.storeName}
                          </p>
                          <p className="text-sm font-bold text-stone-900 truncate">
                            {heroProducts[0].name}
                          </p>
                        </div>
                        <span className="text-sm font-bold text-stone-900 shrink-0">
                          {formatPrice(Number(heroProducts[0].price))}
                        </span>
                      </div>
                    </Link>
                  )}

                  {heroProducts.slice(1, 3).map((item) => (
                    <Link
                      key={item.id}
                      href={`/products/${item.slug}`}
                      className="group relative rounded-2xl overflow-hidden border border-stone-200 bg-white shadow-sm hover:shadow-md transition-all"
                    >
                      <div className="relative aspect-square w-full bg-[#FAF7F2]">
                        <Image
                          src={item.images[0].url}
                          alt={item.images[0].alt ?? item.name}
                          fill
                          className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
                          sizes="(max-width: 1024px) 50vw, 20vw"
                        />
                      </div>
                      <div className="p-3 bg-white border-t border-stone-100">
                        <p className="text-xs font-bold text-stone-900 truncate">{item.name}</p>
                        <p className="text-xs font-semibold text-[#2D5A3D] mt-0.5">
                          {formatPrice(Number(item.price))}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl overflow-hidden border border-stone-200 bg-white shadow-sm aspect-[4/3] relative">
                  <Image
                    src="/images/products/stainless-steel-lunchbox.webp"
                    alt="Handcrafted stainless steel lunchbox"
                    fill
                    priority
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 40vw"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ─── Shop By Category Section ────────────────────────────────────────── */}
      <section className="py-16 bg-white border-b border-stone-200/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#2D5A3D] mb-1">
                Browse by Craft
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight">
                Popular Categories
              </h2>
              <p className="text-sm text-stone-600 mt-1">
                Everyday essentials organized by material and household use.
              </p>
            </div>
            <Link
              href="/products"
              className="text-sm font-semibold text-[#B85D3B] hover:text-[#9E4C2E] flex items-center gap-1 group self-start sm:self-end"
            >
              Browse entire catalog
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {categories.map((cat) => {
              const visual = CATEGORY_VISUALS[cat.slug];
              const subtitle = visual ? visual.subtitle : "Sustainable products";

              return (
                <Link
                  key={cat.id}
                  href={`/products?category=${cat.slug}`}
                  className="group relative flex flex-col justify-between rounded-2xl border border-stone-200 bg-[#FAF7F2]/60 hover:bg-white p-5 transition-all duration-200 hover:shadow-md hover:border-stone-400"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="p-2.5 rounded-xl bg-white border border-stone-200 text-stone-700 group-hover:bg-[#2D5A3D] group-hover:text-white group-hover:border-[#2D5A3D] transition-colors">
                        <CategoryIcon slug={cat.slug} className="h-5 w-5" />
                      </div>
                      <ArrowRight className="h-4 w-4 text-stone-400 opacity-0 group-hover:opacity-100 group-hover:text-[#B85D3B] transition-all" />
                    </div>

                    <h3 className="text-base font-bold text-stone-900 group-hover:text-[#2D5A3D] transition-colors">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-stone-600 mt-1 line-clamp-2 leading-relaxed">
                      {subtitle}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-stone-200/70 flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-stone-600 group-hover:text-[#B85D3B]">
                      Explore items &rarr;
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── Featured Products Section ───────────────────────────────────────── */}
      <section className="py-16 bg-[#FAF7F2] border-b border-stone-200/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#B85D3B] mb-1">
                Hand-Picked Selection
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight">
                Featured Sustainable Goods
              </h2>
              <p className="text-sm text-stone-600 mt-1">
                Every listing includes transparent materials, origin, and supporting certifications.
              </p>
            </div>
            <Link
              href="/products?featured=true"
              className="text-sm font-semibold text-[#B85D3B] hover:text-[#9E4C2E] flex items-center gap-1 group self-start sm:self-end"
            >
              All featured products
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {featuredProducts.map((p) => {
              const avgRating =
                p.reviews.length > 0
                  ? p.reviews.reduce((s, r) => s + r.rating, 0) / p.reviews.length
                  : null;

              return (
                <ProductCard
                  key={p.id}
                  id={p.id}
                  name={p.name}
                  slug={p.slug}
                  shortDescription={p.shortDescription}
                  price={Number(p.price)}
                  compareAtPrice={p.compareAtPrice ? Number(p.compareAtPrice) : null}
                  image={p.images[0] ?? null}
                  vendor={p.vendor}
                  category={p.category}
                  certifications={p.sustainability?.certifications}
                  avgRating={avgRating}
                  reviewCount={p.reviews.length}
                  inStock={
                    (p.inventory?.quantity ?? 0) - (p.inventory?.reservedQuantity ?? 0) > 0 ||
                    p.inventory?.allowBackorder
                  }
                  adminVerified={p.sustainability?.adminVerified}
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── How GreenMarket Works ───────────────────────────────────────────── */}
      <section className="py-16 bg-white border-b border-stone-200/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-[#2D5A3D] mb-1 block">
              How It Works
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight">
              Transparent Discovery, End to End
            </h2>
            <p className="text-sm text-stone-600 mt-1">
              Combining structured vendor facts with guardrailed AI to prevent greenwashing.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {howItWorks.map(({ step, icon: Icon, title, desc }) => (
              <div
                key={step}
                className="bg-[#FAF7F2] rounded-2xl p-6 border border-stone-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="h-10 w-10 rounded-xl bg-white border border-stone-200 text-[#2D5A3D] flex items-center justify-center">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-xs font-bold text-[#B85D3B] bg-white border border-stone-200 px-2.5 py-0.5 rounded-full">
                      Step {step}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-stone-900 mb-2">{title}</h3>
                  <p className="text-xs text-stone-600 leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Featured Artisan Makers Spotlight ───────────────────────────────── */}
      {featuredVendors.length > 0 && (
        <section className="py-16 bg-[#F4EFE6]/70 border-b border-stone-200/80">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#2D5A3D] mb-1">
                  Artisan Network
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight">
                  Meet Our Verified Makers
                </h2>
                <p className="text-sm text-stone-600 mt-1">
                  Support independent eco-enterprises and workshops across India.
                </p>
              </div>
              <Link
                href="/vendors"
                className="text-sm font-semibold text-[#B85D3B] hover:text-[#9E4C2E] flex items-center gap-1 group self-start sm:self-end"
              >
                View all vendors
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {featuredVendors.map((vendor) => (
                <div
                  key={vendor.id}
                  className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3.5">
                        <div className="h-12 w-12 rounded-2xl bg-[#EEF4F0] text-[#2D5A3D] flex items-center justify-center font-bold text-lg border border-[#C8DCD0]">
                          <Store className="h-6 w-6" />
                        </div>
                        <div>
                          <Link href={`/vendors/${vendor.slug}`}>
                            <h3 className="font-bold text-lg text-stone-900 hover:text-[#2D5A3D] transition-colors">
                              {vendor.storeName}
                            </h3>
                          </Link>
                          <div className="flex items-center gap-1 text-xs text-stone-500">
                            <MapPin className="h-3 w-3 text-stone-400" />
                            <span>{vendor.city ? `${vendor.city}, ${vendor.state || "India"}` : "India"}</span>
                          </div>
                        </div>
                      </div>

                      {vendor.rating && (
                        <div className="text-right">
                          <StarRating rating={vendor.rating} count={vendor.reviewCount} />
                        </div>
                      )}
                    </div>

                    <p className="text-xs sm:text-sm text-stone-600 line-clamp-3 leading-relaxed">
                      {vendor.description}
                    </p>

                    {vendor.certifications && vendor.certifications.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {vendor.certifications.map((c) => (
                          <Badge key={c} variant="eco" className="text-xs">
                            {c}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-6 pt-4 border-t border-stone-100 flex items-center justify-between">
                    <span className="text-xs text-stone-500">
                      {vendor.products.length} products listed
                    </span>
                    <Link
                      href={`/vendors/${vendor.slug}`}
                      className="text-xs font-bold text-[#B85D3B] hover:text-[#9E4C2E] flex items-center gap-1"
                    >
                      Visit Storefront &rarr;
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ─── Trust Pillars ──────────────────────────────────────────────────── */}
      <section className="py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-[#2D5A3D] mb-2 block">
              Our Standard
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight">
              Built on Transparency, Not Greenwashing
            </h2>
            <p className="text-sm text-stone-600 mt-2">
              We replace vague marketing buzzwords with structured factual disclosures on every listing.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {trustPillars.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="flex flex-col items-center text-center p-6 rounded-2xl bg-[#FAF7F2] border border-stone-200 hover:border-stone-300 transition-colors"
              >
                <div className="h-12 w-12 rounded-xl bg-white border border-stone-200 text-[#2D5A3D] flex items-center justify-center mb-4">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="font-bold text-stone-900 mb-2 text-base">{title}</h3>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Vendor Onboarding Call To Action ───────────────────────────────── */}
      <section className="bg-stone-900 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-3 text-center lg:text-left">
              <span className="inline-flex items-center rounded-full bg-stone-800 border border-stone-700 px-3 py-1 text-xs font-semibold text-stone-200">
                Artisan &amp; Maker Program
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight">
                Are You a Sustainable Maker or Zero-Waste Brand?
              </h2>
              <p className="text-stone-300 text-sm sm:text-base max-w-2xl leading-relaxed">
                Reach conscious consumers across India. Use our guardrailed AI Description Assistant to draft factual listings from your product specs, manage orders, and grow your store.
              </p>
            </div>
            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 justify-center">
              <Link href="/vendor/apply" className="w-full">
                <Button size="lg" className="w-full bg-[#B85D3B] hover:bg-[#9E4C2E] text-white font-semibold shadow-md">
                  Apply as a Vendor &rarr;
                </Button>
              </Link>
              <Link href="/products" className="w-full">
                <Button size="lg" variant="outline" className="w-full border-stone-600 bg-transparent text-stone-200 hover:bg-stone-800 hover:text-white">
                  Shop the Marketplace
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
