import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Badge, StarRating } from "@/components/ui/index";
import { Store, MapPin, CheckCircle, Package } from "lucide-react";

export const metadata = { title: "Sustainable Vendors" };

export default async function VendorsDirectoryPage() {
  const vendors = await prisma.vendorProfile.findMany({
    where: { status: "APPROVED" },
    include: {
      products: {
        where: { status: "ACTIVE" },
        take: 3,
        select: { id: true, name: true, price: true },
      },
    },
    orderBy: { totalOrders: "desc" },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <p className="text-xs font-bold uppercase tracking-wider text-[#2D5A3D] mb-2">
          Artisan Directory
        </p>
        <h1 className="text-3xl font-extrabold text-stone-900 tracking-tight">
          Verified Sustainable Vendors
        </h1>
        <p className="text-stone-600 mt-2 text-sm">
          Browse verified artisans, eco-conscious manufacturers, and zero-waste stores across India.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {vendors.map((vendor) => (
          <div
            key={vendor.id}
            className="bg-white rounded-2xl border border-stone-200 p-6 flex flex-col justify-between hover:shadow-md hover:border-stone-300 transition-all"
          >
            <div>
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="h-12 w-12 rounded-xl bg-[#EEF4F0] text-[#2D5A3D] border border-[#C8DCD0] flex items-center justify-center font-bold text-lg">
                  <Store className="h-6 w-6" />
                </div>
                <Badge variant="eco" className="flex items-center gap-1">
                  <CheckCircle className="h-3 w-3" /> Verified Vendor
                </Badge>
              </div>

              <Link href={`/vendors/${vendor.slug}`}>
                <h2 className="text-lg font-bold text-stone-900 hover:text-[#B85D3B] transition-colors">
                  {vendor.storeName}
                </h2>
              </Link>

              <div className="flex items-center gap-1 text-xs text-stone-500 mt-1 mb-3">
                <MapPin className="h-3.5 w-3.5 text-stone-400" />
                <span>{vendor.city ? `${vendor.city}, ${vendor.state || "India"}` : "India"}</span>
              </div>

              <p className="text-sm text-stone-600 line-clamp-3 mb-4 leading-relaxed">
                {vendor.description || vendor.sustainabilityStatement}
              </p>

              {vendor.certifications?.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-4">
                  {vendor.certifications.map((c) => (
                    <Badge key={c} variant="default" className="text-xs">
                      {c}
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-stone-100 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs text-stone-500">
                <Package className="h-4 w-4 text-stone-400" />
                <span>{vendor.products.length} products listed</span>
              </div>

              {vendor.rating ? (
                <StarRating rating={vendor.rating} count={vendor.reviewCount} />
              ) : (
                <Link
                  href={`/vendors/${vendor.slug}`}
                  className="text-xs font-semibold text-[#B85D3B] hover:underline"
                >
                  Visit store &rarr;
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
