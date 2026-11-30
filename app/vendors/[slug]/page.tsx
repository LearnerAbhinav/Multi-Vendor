import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import ProductCard from "@/components/products/ProductCard";
import { Badge, StarRating, Card } from "@/components/ui/index";
import {
  Store,
  MapPin,
  ShieldCheck,
  Globe,
  Phone,
  Mail,
  CheckCircle2,
  Calendar,
  Package,
} from "lucide-react";
import type { Metadata } from "next";

export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> }
): Promise<Metadata> {
  const { slug } = await params;
  const vendor = await prisma.vendorProfile.findUnique({
    where: { slug },
    select: { storeName: true, description: true },
  });
  if (!vendor) return { title: "Vendor Store Not Found" };
  return { title: `${vendor.storeName} — Sustainable Store`, description: vendor.description ?? undefined };
}

export default async function VendorStorefrontPage(
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  const vendor = await prisma.vendorProfile.findUnique({
    where: { slug },
    include: {
      user: { select: { name: true, email: true } },
      products: {
        where: { status: "ACTIVE" },
        include: {
          category: { select: { name: true, slug: true } },
          images: { where: { isPrimary: true }, take: 1 },
          sustainability: { select: { certifications: true, adminVerified: true } },
          inventory: true,
          reviews: { select: { rating: true } },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!vendor || vendor.status !== "APPROVED") notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-2 text-xs text-gray-500 mb-6">
        <Link href="/" className="hover:text-emerald-700">Home</Link>
        <span>/</span>
        <Link href="/vendors" className="hover:text-emerald-700">Vendors</Link>
        <span>/</span>
        <span className="text-gray-900 font-medium">{vendor.storeName}</span>
      </nav>

      {/* Vendor Header Hero Banner */}
      <div className="rounded-3xl bg-stone-900 text-white p-8 sm:p-10 mb-10 shadow-md relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-5">
            <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl bg-stone-800 border border-stone-700 flex items-center justify-center text-emerald-300 font-bold text-2xl flex-shrink-0">
              <Store className="h-8 w-8 sm:h-10 sm:w-10" />
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                  {vendor.storeName}
                </h1>
                <Badge variant="eco" className="bg-[#2D5A3D] text-white border-[#3E7A54] text-xs">
                  <ShieldCheck className="h-3.5 w-3.5 mr-1 text-emerald-200" />
                  Verified Sustainable Maker
                </Badge>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-stone-300">
                <span className="flex items-center gap-1">
                  <MapPin className="h-4 w-4 text-stone-400" />
                  {vendor.city ? `${vendor.city}, ${vendor.state || "India"}` : "India"}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="h-4 w-4 text-stone-400" />
                  Joined {new Date(vendor.createdAt).getFullYear()}
                </span>
                <span className="flex items-center gap-1">
                  <Package className="h-4 w-4 text-stone-400" />
                  {vendor.products.length} Active Listings
                </span>
              </div>
            </div>
          </div>

          {/* Rating and Reviews snapshot */}
          {vendor.rating && (
            <div className="flex flex-col items-start md:items-end bg-stone-800/80 rounded-2xl p-4 border border-stone-700 self-start">
              <div className="text-2xl font-black text-white flex items-center gap-2">
                {vendor.rating.toFixed(1)}
                <span className="text-xs font-normal text-stone-300">/ 5.0</span>
              </div>
              <StarRating rating={vendor.rating} count={vendor.reviewCount} />
              <span className="text-[11px] text-stone-300 mt-1">Verified Buyer Feedback</span>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Column: Vendor Bio, Verification, & Certifications */}
        <aside className="lg:col-span-4 space-y-6">
          <Card className="p-6 border-gray-200">
            <h2 className="text-base font-bold text-gray-900 mb-3">About the Artisan Brand</h2>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              {vendor.description || "Dedicated to authentic zero-waste everyday goods."}
            </p>

            {/* Structured Sustainability Statement */}
            {vendor.sustainabilityStatement && (
              <div className="mt-5 pt-4 border-t border-gray-100">
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 uppercase tracking-wider mb-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Environmental Statement
                </div>
                <div className="bg-emerald-50/70 rounded-xl p-3.5 border border-emerald-100 text-xs text-emerald-900 leading-relaxed">
                  {vendor.sustainabilityStatement}
                </div>
              </div>
            )}

            {/* Certifications held */}
            {vendor.certifications && vendor.certifications.length > 0 && (
              <div className="mt-5 pt-4 border-t border-gray-100">
                <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-2">
                  Third-Party Certifications
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {vendor.certifications.map((c) => (
                    <Badge key={c} variant="eco" className="text-xs font-medium">
                      {c}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Contact & Transparency */}
            <div className="mt-5 pt-4 border-t border-gray-100 space-y-2 text-xs text-gray-600">
              {vendor.website && (
                <div className="flex items-center gap-2">
                  <Globe className="h-3.5 w-3.5 text-gray-400" />
                  <a href={vendor.website} target="_blank" rel="noopener noreferrer" className="hover:text-emerald-700 truncate">
                    {vendor.website.replace(/^https?:\/\//, "")}
                  </a>
                </div>
              )}
              {vendor.phone && (
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-gray-400" />
                  <span>{vendor.phone}</span>
                </div>
              )}
              {vendor.email && (
                <div className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-gray-400" />
                  <span>{vendor.email}</span>
                </div>
              )}
            </div>
          </Card>
        </aside>

        {/* Right Column: Active Products Catalog */}
        <main className="lg:col-span-8">
          <div className="flex items-center justify-between mb-6 pb-3 border-b border-gray-200">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Products by {vendor.storeName}</h2>
              <p className="text-xs text-gray-500 mt-0.5">
                All products ship directly from this certified artisan workshop.
              </p>
            </div>
            <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              {vendor.products.length} Items Available
            </span>
          </div>

          {vendor.products.length === 0 ? (
            <div className="text-center py-16 bg-gray-50 rounded-2xl border border-gray-200">
              <Package className="mx-auto h-12 w-12 text-gray-300 mb-2" />
              <h3 className="text-sm font-semibold text-gray-900">No active products right now</h3>
              <p className="text-xs text-gray-500 mt-1">Check back soon for new sustainable handcrafted batches.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {vendor.products.map((p) => {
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
                    vendor={{ storeName: vendor.storeName, slug: vendor.slug }}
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
          )}
        </main>
      </div>
    </div>
  );
}
