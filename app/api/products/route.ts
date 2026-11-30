import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const querySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(48).default(16),
  category: z.string().optional(),
  vendor: z.string().optional(),
  q: z.string().optional(),
  minPrice: z.coerce.number().optional(),
  maxPrice: z.coerce.number().optional(),
  materials: z.string().optional(), // comma-separated
  certifications: z.string().optional(), // comma-separated
  sortBy: z.enum(["price_asc", "price_desc", "rating", "newest"]).optional(),
  featured: z.coerce.boolean().optional(),
});

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const params = Object.fromEntries(url.searchParams.entries());
    const query = querySchema.parse(params);

    const where: Record<string, unknown> = {
      status: "ACTIVE",
      vendor: { status: "APPROVED" },
    };

    if (query.category) where.category = { slug: query.category };
    if (query.vendor) where.vendor = { ...(where.vendor as object), slug: query.vendor };
    if (query.featured) where.isFeatured = true;
    if (query.q) {
      where.OR = [
        { name: { contains: query.q, mode: "insensitive" } },
        { shortDescription: { contains: query.q, mode: "insensitive" } },
        { description: { contains: query.q, mode: "insensitive" } },
        { tags: { has: query.q.toLowerCase() } },
      ];
    }

    const priceFilter: Record<string, number> = {};
    if (query.minPrice !== undefined) priceFilter.gte = query.minPrice;
    if (query.maxPrice !== undefined) priceFilter.lte = query.maxPrice;
    if (Object.keys(priceFilter).length > 0) where.price = priceFilter;

    if (query.materials) {
      const mats = query.materials.split(",").map((m) => m.trim());
      where.sustainability = {
        materials: { hasSome: mats },
      };
    }

    if (query.certifications) {
      const certs = query.certifications.split(",").map((c) => c.trim());
      where.sustainability = {
        ...(where.sustainability as object || {}),
        certifications: { hasSome: certs },
      };
    }

    const orderBy: Record<string, string> = {};
    if (query.sortBy === "price_asc") orderBy.price = "asc";
    else if (query.sortBy === "price_desc") orderBy.price = "desc";
    else if (query.sortBy === "newest") orderBy.createdAt = "desc";
    else orderBy.createdAt = "desc"; // default

    const skip = (query.page - 1) * query.limit;

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy,
        skip,
        take: query.limit,
        select: {
          id: true,
          name: true,
          slug: true,
          shortDescription: true,
          price: true,
          compareAtPrice: true,
          isFeatured: true,
          tags: true,
          createdAt: true,
          vendor: {
            select: { storeName: true, slug: true, status: true },
          },
          category: { select: { name: true, slug: true } },
          images: {
            where: { isPrimary: true },
            select: { url: true, alt: true },
            take: 1,
          },
          sustainability: {
            select: { certifications: true, materials: true, adminVerified: true },
          },
          inventory: {
            select: { quantity: true, reservedQuantity: true, allowBackorder: true },
          },
          reviews: { select: { rating: true } },
        },
      }),
      prisma.product.count({ where }),
    ]);

    const productsWithStats = products.map((p) => ({
      ...p,
      avgRating:
        p.reviews.length > 0
          ? p.reviews.reduce((s, r) => s + r.rating, 0) / p.reviews.length
          : null,
      reviewCount: p.reviews.length,
      inStock:
        (p.inventory?.quantity ?? 0) - (p.inventory?.reservedQuantity ?? 0) > 0 ||
        p.inventory?.allowBackorder,
    }));

    return NextResponse.json({
      products: productsWithStats,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        pages: Math.ceil(total / query.limit),
      },
    });
  } catch (error) {
    console.error("[GET /api/products]", error);
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}
