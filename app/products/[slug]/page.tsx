import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { Badge, StarRating, Card } from "@/components/ui/index";
import CategoryIcon from "@/components/ui/CategoryIcon";
import { ShieldCheck, MapPin, Truck, Info, Leaf, CheckCircle2, PackageCheck } from "lucide-react";
import ReviewSection from "@/components/reviews/ReviewSection";
import AddToCartButton from "@/components/products/AddToCartButton";
import ProductCard from "@/components/products/ProductCard";
import type { Metadata } from "next";

export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> }
): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    select: { name: true, shortDescription: true },
  });
  if (!product) return { title: "Product Not Found" };
  return { title: product.name, description: product.shortDescription ?? undefined };
}

export default async function ProductDetailPage(
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  const product = await prisma.product.findUnique({
    where: { slug, status: "ACTIVE" },
    include: {
      vendor: true,
      category: true,
      images: { orderBy: { sortOrder: "asc" } },
      sustainability: true,
      inventory: true,
      reviews: {
        where: { isApproved: true },
        include: { user: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
        take: 10,
      },
    },
  });

  if (!product || product.vendor.status !== "APPROVED") notFound();

  const avgRating =
    product.reviews.length > 0
      ? product.reviews.reduce((s, r) => s + r.rating, 0) / product.reviews.length
      : null;

  const inStock =
    (product.inventory?.quantity ?? 0) - (product.inventory?.reservedQuantity ?? 0) > 0 ||
    product.inventory?.allowBackorder;

  const related = await prisma.product.findMany({
    where: {
      categoryId: product.categoryId,
      status: "ACTIVE",
      id: { not: product.id },
      vendor: { status: "APPROVED" },
    },
    take: 4,
    include: {
      vendor: { select: { storeName: true, slug: true } },
      category: { select: { name: true, slug: true } },
      images: { where: { isPrimary: true }, take: 1 },
      sustainability: { select: { certifications: true, adminVerified: true } },
      inventory: true,
      reviews: { select: { rating: true } },
    },
  });

  const primaryImage = product.images.find((i) => i.isPrimary) ?? product.images[0];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-2 text-xs sm:text-sm text-stone-500 mb-6">
        <Link href="/" className="hover:text-[#B85D3B]">Home</Link>
        <span>/</span>
        <Link href="/products" className="hover:text-[#B85D3B]">Products</Link>
        <span>/</span>
        <Link href={`/products?category=${product.category.slug}`} className="hover:text-[#B85D3B] flex items-center gap-1">
          <CategoryIcon slug={product.category.slug} className="h-3.5 w-3.5" />
          {product.category.name}
        </Link>
        <span>/</span>
        <span className="text-stone-900 font-medium truncate max-w-[200px]">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 mb-16 items-start">
        {/* Left Column: Product Photography Display */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-square w-full rounded-3xl overflow-hidden bg-[#F4EFE6] border border-stone-200 shadow-sm">
            {primaryImage ? (
              <Image
                src={primaryImage.url}
                alt={primaryImage.alt ?? product.name}
                fill
                className="object-cover object-center"
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center bg-[#F4EFE6]">
                <Leaf className="h-16 w-16 text-[#2D5A3D]/60 mb-2" />
                <span className="text-sm font-semibold text-stone-900">{product.name}</span>
                <span className="text-xs text-stone-500 mt-1">Authentic sustainable listing</span>
              </div>
            )}

            {product.sustainability?.adminVerified && (
              <div className="absolute top-4 left-4 z-10">
                <Badge variant="eco" className="bg-[#2D5A3D]/95 text-white backdrop-blur-md px-3 py-1 text-xs shadow-md border-[#3E7A54]">
                  <ShieldCheck className="h-3.5 w-3.5 mr-1 text-emerald-200" />
                  Admin Verified Claims
                </Badge>
              </div>
            )}
          </div>

          {/* Guarantee Badges Under Image */}
          <div className="grid grid-cols-3 gap-3 pt-2">
            <div className="rounded-xl bg-white border border-stone-200 p-3 text-center">
              <PackageCheck className="h-5 w-5 mx-auto text-[#2D5A3D] mb-1" />
              <div className="text-[11px] font-bold text-stone-900">Plastic-Free</div>
              <div className="text-[10px] text-stone-500">100% paper packaging</div>
            </div>
            <div className="rounded-xl bg-white border border-stone-200 p-3 text-center">
              <CheckCircle2 className="h-5 w-5 mx-auto text-[#2D5A3D] mb-1" />
              <div className="text-[11px] font-bold text-stone-900">Verified Origin</div>
              <div className="text-[10px] text-stone-500">{product.sustainability?.origin ?? "India"}</div>
            </div>
            <div className="rounded-xl bg-white border border-stone-200 p-3 text-center">
              <Truck className="h-5 w-5 mx-auto text-[#2D5A3D] mb-1" />
              <div className="text-[11px] font-bold text-stone-900">Fast Shipping</div>
              <div className="text-[10px] text-stone-500">Free over ₹500</div>
            </div>
          </div>
        </div>

        {/* Right Column: Details, Specifications, & Cart */}
        <div className="lg:col-span-6 flex flex-col gap-5">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Link
                href={`/vendors/${product.vendor.slug}`}
                className="text-xs font-semibold uppercase tracking-wider text-[#B85D3B] hover:text-[#9E4C2E]"
              >
                {product.vendor.storeName}
              </Link>
              <span className="text-stone-300">&bull;</span>
              <span className="text-xs text-stone-500 font-medium">
                {product.category.name}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight leading-tight">
              {product.name}
            </h1>
          </div>

          {/* Rating */}
          <div className="flex items-center gap-3">
            {avgRating !== null ? (
              <div className="flex items-center gap-2">
                <StarRating rating={avgRating} count={product.reviews.length} />
                <span className="text-xs font-semibold text-stone-700">
                  {avgRating.toFixed(1)} / 5.0
                </span>
              </div>
            ) : (
              <span className="text-xs text-[#2D5A3D] font-medium">New Listing</span>
            )}
            <span className="text-stone-300">&bull;</span>
            <span className={`text-xs font-semibold ${inStock ? "text-[#2D5A3D]" : "text-rose-700"}`}>
              {inStock ? "In Stock & Ready to Dispatch" : "Temporarily Sold Out"}
            </span>
          </div>

          {/* Pricing */}
          <div className="flex items-baseline gap-3 pt-1">
            <span className="text-3xl sm:text-4xl font-extrabold text-stone-900 tracking-tight">
              {formatPrice(product.price)}
            </span>
            {product.compareAtPrice && Number(product.compareAtPrice) > Number(product.price) && (
              <>
                <span className="text-base text-stone-400 line-through">
                  {formatPrice(product.compareAtPrice)}
                </span>
                <span className="rounded-full bg-[#B85D3B]/15 text-[#B85D3B] text-xs font-bold px-2.5 py-0.5">
                  Save {formatPrice(Number(product.compareAtPrice) - Number(product.price))}
                </span>
              </>
            )}
          </div>

          {product.shortDescription && (
            <p className="text-sm text-stone-600 leading-relaxed">
              {product.shortDescription}
            </p>
          )}

          {/* Add to Cart Actions */}
          <div className="pt-2 pb-2">
            <AddToCartButton productId={product.id} inStock={!!inStock} />
          </div>

          {/* Structured Sustainability Card */}
          {product.sustainability && (
            <Card className="bg-[#EEF4F0]/80 border-[#C8DCD0] shadow-xs">
              <div className="p-5 space-y-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-[#2D5A3D] text-white">
                      <Leaf className="h-4 w-4" />
                    </div>
                    <span className="font-bold text-stone-900 text-sm">
                      Structured Sustainability Breakdown
                    </span>
                  </div>
                  {product.sustainability.adminVerified && (
                    <Badge variant="eco" className="text-[11px] font-semibold">
                      Verified Listing
                    </Badge>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-stone-800 pt-1">
                  {product.sustainability.materials.length > 0 && (
                    <div>
                      <span className="font-bold block text-[#2D5A3D]">Materials Used:</span>
                      <span>{product.sustainability.materials.join(", ")}</span>
                    </div>
                  )}

                  {product.sustainability.packaging && (
                    <div>
                      <span className="font-bold block text-[#2D5A3D]">Packaging Type:</span>
                      <span>{product.sustainability.packaging}</span>
                    </div>
                  )}

                  {product.sustainability.origin && (
                    <div className="flex items-start gap-1">
                      <div>
                        <span className="font-bold block text-[#2D5A3D]">Manufacturing Origin:</span>
                        <div className="flex items-center gap-1 mt-0.5">
                          <MapPin className="h-3.5 w-3.5 text-[#2D5A3D]" />
                          <span>{product.sustainability.origin}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {product.sustainability.lifespan && (
                    <div>
                      <span className="font-bold block text-[#2D5A3D]">Expected Lifespan:</span>
                      <span>{product.sustainability.lifespan}</span>
                    </div>
                  )}

                  {product.sustainability.endOfLife && (
                    <div className="sm:col-span-2">
                      <span className="font-bold block text-[#2D5A3D]">Disposal / End-of-Life:</span>
                      <span>{product.sustainability.endOfLife}</span>
                    </div>
                  )}
                </div>

                {product.sustainability.certifications.length > 0 && (
                  <div className="pt-2 border-t border-[#C8DCD0]">
                    <span className="font-bold text-xs text-[#2D5A3D] block mb-1.5">
                      Third-Party Certifications:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {product.sustainability.certifications.map((c) => (
                        <Badge key={c} variant="eco" className="bg-white">
                          {c}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-1.5 text-[11px] text-[#2D5A3D] pt-1">
                  <Info className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
                  <span>
                    GreenMarket requires all sellers to substantiate lifecycle facts. Unverified green claims are strictly disallowed.
                  </span>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* Description Tab */}
      <div className="mb-16 bg-white rounded-3xl border border-stone-200 p-8 shadow-xs">
        <h2 className="text-xl font-bold text-stone-900 mb-4">Detailed Product Specifications</h2>
        <div className="prose prose-sm max-w-none text-stone-700 whitespace-pre-line leading-relaxed">
          {product.description}
        </div>
      </div>

      {/* Customer Reviews Section */}
      <div className="mb-16">
        <ReviewSection productId={product.id} initialReviews={product.reviews} />
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <div className="pt-8 border-t border-stone-200">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-stone-900">Related Sustainable Products</h2>
            <Link href={`/products?category=${product.category.slug}`} className="text-xs font-semibold text-[#B85D3B] hover:underline">
              More in {product.category.name} &rarr;
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {related.map((p) => {
              const rating =
                p.reviews.length > 0
                  ? p.reviews.reduce((s, r) => s + r.rating, 0) / p.reviews.length
                  : null;
              return (
                <ProductCard
                  key={p.id}
                  id={p.id}
                  name={p.name}
                  slug={p.slug}
                  price={Number(p.price)}
                  compareAtPrice={p.compareAtPrice ? Number(p.compareAtPrice) : null}
                  image={p.images[0] ?? null}
                  vendor={p.vendor}
                  category={p.category}
                  certifications={p.sustainability?.certifications}
                  avgRating={rating}
                  reviewCount={p.reviews.length}
                  inStock={(p.inventory?.quantity ?? 0) > 0 || p.inventory?.allowBackorder}
                  adminVerified={p.sustainability?.adminVerified}
                />
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
