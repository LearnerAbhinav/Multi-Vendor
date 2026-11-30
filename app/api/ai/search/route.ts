import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAIProvider } from "@/lib/ai/provider";
import { aiSearchSchema } from "@/lib/validations";

export async function POST(req: Request) {
  try {
    const body = await req.json() as unknown;
    const parsed = aiSearchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid query", issues: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const ai = getAIProvider();
    let parseResult;

    try {
      parseResult = await ai.parseSearchQuery(parsed.data.query);
    } catch {
      // AI unavailable — fall back to keyword search
      parseResult = {
        filters: { query: parsed.data.query },
        explanation: "AI search is unavailable. Showing keyword results.",
      };
    }

    const { filters, explanation } = parseResult;

    // Build Prisma query from filters — products always come from DB, never AI-invented
    const where: Record<string, unknown> = {
      status: "ACTIVE",
      vendor: { status: "APPROVED" },
    };

    if (filters.query) {
      const words = filters.query.split(/\s+/).filter((w) => w.length > 2);
      where.OR = [
        { name: { contains: filters.query, mode: "insensitive" } },
        { shortDescription: { contains: filters.query, mode: "insensitive" } },
        { description: { contains: filters.query, mode: "insensitive" } },
        { tags: { has: filters.query.toLowerCase() } },
        ...words.map((w) => ({ name: { contains: w, mode: "insensitive" } })),
        ...words.map((w) => ({ tags: { has: w.toLowerCase() } })),
      ];
    }

    if (filters.categorySlug) {
      where.category = { slug: filters.categorySlug };
    }

    const priceFilter: Record<string, number> = {};
    if (filters.minPrice) priceFilter.gte = filters.minPrice;
    if (filters.maxPrice) priceFilter.lte = filters.maxPrice;
    if (Object.keys(priceFilter).length) where.price = priceFilter;

    if (filters.materials?.length) {
      where.sustainability = { materials: { hasSome: filters.materials } };
    }
    if (filters.certifications?.length) {
      where.sustainability = {
        ...(where.sustainability as object || {}),
        certifications: { hasSome: filters.certifications },
      };
    }
    if (filters.origin) {
      where.sustainability = {
        ...(where.sustainability as object || {}),
        origin: { contains: filters.origin, mode: "insensitive" },
      };
    }

    const orderBy: Record<string, string> = {};
    if (filters.sortBy === "price_asc") orderBy.price = "asc";
    else if (filters.sortBy === "price_desc") orderBy.price = "desc";
    else if (filters.sortBy === "newest") orderBy.createdAt = "desc";
    else orderBy.createdAt = "desc";

    let products = await prisma.product.findMany({
      where,
      orderBy,
      take: 20,
      select: {
        id: true,
        name: true,
        slug: true,
        shortDescription: true,
        price: true,
        compareAtPrice: true,
        vendor: { select: { storeName: true, slug: true } },
        category: { select: { name: true, slug: true } },
        images: { where: { isPrimary: true }, take: 1 },
        sustainability: { select: { certifications: true, materials: true } },
        inventory: { select: { quantity: true, reservedQuantity: true, allowBackorder: true } },
        reviews: { select: { rating: true } },
      },
    });

    // Fallback: If strict array matching on materials/certifications yielded 0 results, relax the sustainability filter
    if (products.length === 0 && where.sustainability) {
      const relaxedWhere = { ...where };
      delete relaxedWhere.sustainability;
      products = await prisma.product.findMany({
        where: relaxedWhere,
        orderBy,
        take: 20,
        select: {
          id: true,
          name: true,
          slug: true,
          shortDescription: true,
          price: true,
          compareAtPrice: true,
          vendor: { select: { storeName: true, slug: true } },
          category: { select: { name: true, slug: true } },
          images: { where: { isPrimary: true }, take: 1 },
          sustainability: { select: { certifications: true, materials: true } },
          inventory: { select: { quantity: true, reservedQuantity: true, allowBackorder: true } },
          reviews: { select: { rating: true } },
        },
      });
    }

    const enriched = products.map((p) => ({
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
      products: enriched,
      filters,
      explanation,
      aiParsed: true,
      total: enriched.length,
    });
  } catch (error) {
    console.error("[AI search]", error);
    return NextResponse.json(
      { error: "Search failed. Please try again." },
      { status: 500 }
    );
  }
}
