import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { productSchema } from "@/lib/validations";
import { slugify } from "@/lib/utils";

// GET vendor's products
export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const vendor = await prisma.vendorProfile.findUnique({
    where: { userId: session.user.id },
  });
  if (!vendor) return NextResponse.json({ error: "Vendor profile not found" }, { status: 404 });

  const url = new URL(req.url);
  const page = Math.max(1, parseInt(url.searchParams.get("page") ?? "1"));
  const limit = Math.min(50, parseInt(url.searchParams.get("limit") ?? "20"));

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where: { vendorId: vendor.id },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        images: { where: { isPrimary: true }, take: 1 },
        inventory: true,
        category: { select: { name: true, slug: true } },
        reviews: { select: { rating: true } },
      },
    }),
    prisma.product.count({ where: { vendorId: vendor.id } }),
  ]);

  return NextResponse.json({ products, total, page, limit, pages: Math.ceil(total / limit) });
}

// CREATE product
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const vendor = await prisma.vendorProfile.findUnique({
    where: { userId: session.user.id },
  });
  if (!vendor) return NextResponse.json({ error: "Vendor profile not found" }, { status: 404 });
  if (vendor.status !== "APPROVED") {
    return NextResponse.json({ error: "Vendor account is not approved" }, { status: 403 });
  }

  const body = await req.json() as unknown;
  const parsed = productSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const baseSlug = slugify(data.name);

  // Ensure unique slug
  let slug = baseSlug;
  let attempt = 0;
  while (await prisma.product.findUnique({ where: { slug } })) {
    slug = `${baseSlug}-${++attempt}`;
  }

  const {
    materials, packaging, origin, certifications, carbonFootprint,
    lifespan, endOfLife, vendorClaims,
    quantity, trackInventory, allowBackorder, lowStockAlert,
    ...productData
  } = data;

  const product = await prisma.product.create({
    data: {
      ...productData,
      vendorId: vendor.id,
      slug,
      price: data.price,
      compareAtPrice: data.compareAtPrice || null,
      sustainability: {
        create: {
          materials,
          packaging,
          origin,
          certifications,
          carbonFootprint,
          lifespan,
          endOfLife,
          vendorClaims,
        },
      },
      inventory: {
        create: {
          quantity,
          trackInventory,
          allowBackorder,
          lowStockAlert,
        },
      },
    },
    include: { sustainability: true, inventory: true },
  });

  return NextResponse.json(product, { status: 201 });
}
