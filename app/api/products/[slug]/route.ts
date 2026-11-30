import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const product = await prisma.product.findUnique({
      where: { slug, status: "ACTIVE" },
      include: {
        vendor: {
          select: {
            id: true,
            storeName: true,
            slug: true,
            description: true,
            logo: true,
            city: true,
            country: true,
            status: true,
            rating: true,
            reviewCount: true,
          },
        },
        category: { select: { id: true, name: true, slug: true } },
        images: { orderBy: { sortOrder: "asc" } },
        sustainability: true,
        inventory: true,
        reviews: {
          where: { isApproved: true },
          include: {
            user: { select: { name: true, image: true } },
          },
          orderBy: { createdAt: "desc" },
          take: 20,
        },
      },
    });

    if (!product || product.vendor.status !== "APPROVED") {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const avgRating =
      product.reviews.length > 0
        ? product.reviews.reduce((s, r) => s + r.rating, 0) / product.reviews.length
        : null;

    // Related products
    const related = await prisma.product.findMany({
      where: {
        categoryId: product.categoryId,
        status: "ACTIVE",
        id: { not: product.id },
        vendor: { status: "APPROVED" },
      },
      take: 4,
      select: {
        id: true,
        name: true,
        slug: true,
        price: true,
        compareAtPrice: true,
        images: { where: { isPrimary: true }, take: 1 },
        reviews: { select: { rating: true } },
        vendor: { select: { storeName: true, slug: true } },
      },
    });

    return NextResponse.json({ product, avgRating, related });
  } catch (error) {
    console.error("[GET /api/products/[slug]]", error);
    return NextResponse.json({ error: "Failed to fetch product" }, { status: 500 });
  }
}
