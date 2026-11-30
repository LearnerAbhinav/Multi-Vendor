"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { formatPrice, calculateDiscountPercentage } from "@/lib/utils";
import { Badge, StarRating } from "@/components/ui/index";
import { ShieldCheck, ImageOff, ArrowUpRight } from "lucide-react";

interface ProductCardProps {
  id: string;
  name: string;
  slug: string;
  shortDescription?: string | null;
  price: number | string;
  compareAtPrice?: number | string | null;
  image?: { url: string; alt?: string | null } | null;
  vendor: { storeName: string; slug: string };
  category?: { name: string; slug: string };
  certifications?: string[];
  avgRating?: number | null;
  reviewCount?: number;
  inStock?: boolean;
  adminVerified?: boolean;
}

export default function ProductCard({
  name,
  slug,
  shortDescription,
  price,
  compareAtPrice,
  image,
  vendor,
  category,
  certifications = [],
  avgRating,
  reviewCount = 0,
  inStock = true,
  adminVerified,
}: ProductCardProps) {
  const [imageError, setImageError] = useState(false);

  const discountPct =
    compareAtPrice && Number(compareAtPrice) > Number(price)
      ? calculateDiscountPercentage(Number(price), Number(compareAtPrice))
      : 0;

  const imageUrl = image?.url;

  return (
    <article className="group relative flex flex-col rounded-2xl border border-stone-200 bg-white shadow-xs hover:shadow-lg hover:border-stone-400 transition-all duration-300 overflow-hidden">
      {/* Product Image Stage */}
      <Link
        href={`/products/${slug}`}
        className="relative block aspect-square w-full bg-[#F4EFE6] overflow-hidden"
        aria-label={`View ${name}`}
      >
        {imageUrl && !imageError ? (
          <Image
            src={imageUrl}
            alt={image?.alt ?? name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
            onError={() => {
              console.warn(`[ImageLoadError] Failed to render image asset: ${imageUrl} for product "${name}"`);
              setImageError(true);
            }}
            priority={false}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center bg-[#F4EFE6]">
            <div className="rounded-2xl bg-white p-3 shadow-sm border border-stone-200 mb-2">
              <ImageOff className="h-8 w-8 text-stone-500" />
            </div>
            <span className="text-xs font-semibold text-stone-800">{name}</span>
            {process.env.NODE_ENV === "development" && imageError && (
              <span className="mt-1 text-[10px] font-mono text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                Asset Missing: {imageUrl}
              </span>
            )}
          </div>
        )}

        {/* Badges Over Image */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {discountPct > 0 && (
            <span className="inline-flex items-center rounded-full bg-[#B85D3B] px-2.5 py-0.5 text-xs font-bold text-white shadow-sm">
              Save {discountPct}%
            </span>
          )}
          {adminVerified && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#2D5A3D]/95 backdrop-blur-sm px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-sm">
              <ShieldCheck className="h-3 w-3 text-emerald-200" />
              Verified
            </span>
          )}
        </div>

        {/* Stock Status Badge */}
        {!inStock && (
          <div className="absolute inset-0 bg-white/80 backdrop-blur-xs flex items-center justify-center z-10">
            <span className="rounded-full bg-stone-900 px-3 py-1 text-xs font-medium text-white shadow-sm">
              Sold Out
            </span>
          </div>
        )}

        {/* Hover Quick Action Cue */}
        <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <div className="rounded-full bg-white/95 p-2 text-stone-800 shadow-md hover:bg-[#B85D3B] hover:text-white transition-colors">
            <ArrowUpRight className="h-4 w-4" />
          </div>
        </div>
      </Link>

      {/* Card Details */}
      <div className="flex flex-1 flex-col p-4 sm:p-5 gap-2.5">
        {/* Category & Vendor metadata */}
        <div className="flex items-center justify-between gap-2 text-xs">
          <Link
            href={`/vendors/${vendor.slug}`}
            className="font-semibold text-[#B85D3B] hover:text-[#9E4C2E] truncate"
            title={`Store: ${vendor.storeName}`}
          >
            {vendor.storeName}
          </Link>
          {category && (
            <span className="text-[11px] text-stone-600 font-medium px-2 py-0.5 rounded-full bg-stone-100 shrink-0">
              {category.name}
            </span>
          )}
        </div>

        {/* Product Title */}
        <Link href={`/products/${slug}`} className="group-hover:text-[#2D5A3D] transition-colors">
          <h3 className="text-sm sm:text-base font-semibold text-stone-900 line-clamp-2 leading-snug">
            {name}
          </h3>
        </Link>

        {shortDescription && (
          <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed">
            {shortDescription}
          </p>
        )}

        {/* Certifications and Sustainable Facts */}
        {certifications.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {certifications.slice(0, 2).map((cert) => (
              <Badge key={cert} variant="eco" className="text-[11px] py-0.5 px-2 font-medium">
                {cert}
              </Badge>
            ))}
            {certifications.length > 2 && (
              <span className="text-[10px] text-stone-500 self-center font-medium">
                +{certifications.length - 2} more
              </span>
            )}
          </div>
        )}

        {/* Rating Section */}
        {avgRating !== null && avgRating !== undefined && (
          <div className="pt-1">
            <StarRating rating={avgRating} count={reviewCount} />
          </div>
        )}

        {/* Price & Primary CTA */}
        <div className="flex items-baseline justify-between mt-auto pt-3 border-t border-stone-100">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-stone-900 tracking-tight">
              {formatPrice(price)}
            </span>
            {compareAtPrice && Number(compareAtPrice) > Number(price) && (
              <span className="text-xs text-stone-400 line-through">
                {formatPrice(compareAtPrice)}
              </span>
            )}
          </div>
          <span className="text-xs font-semibold text-stone-700 group-hover:text-[#B85D3B] group-hover:translate-x-0.5 transition-all">
            View Details &rarr;
          </span>
        </div>
      </div>
    </article>
  );
}
