import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { vendorApplicationSchema } from "@/lib/validations";
import { slugify } from "@/lib/utils";

// Apply as vendor
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = session.user.id;

  const existing = await prisma.vendorProfile.findUnique({
    where: { userId },
  });
  if (existing) {
    return NextResponse.json({ error: "You already have a vendor application" }, { status: 409 });
  }

  const body = await req.json() as unknown;
  const parsed = vendorApplicationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input", issues: parsed.error.flatten() }, { status: 400 });
  }

  const baseSlug = slugify(parsed.data.storeName);
  let slug = baseSlug;
  let attempt = 0;
  while (await prisma.vendorProfile.findUnique({ where: { slug } })) {
    slug = `${baseSlug}-${++attempt}`;
  }

  const vendor = await prisma.vendorProfile.create({
    data: {
      userId,
      storeName: parsed.data.storeName,
      description: parsed.data.description,
      sustainabilityStatement: parsed.data.sustainabilityStatement,
      website: parsed.data.website || null,
      email: parsed.data.email || null,
      phone: parsed.data.phone || null,
      address: parsed.data.address || null,
      city: parsed.data.city || null,
      state: parsed.data.state || null,
      certifications: parsed.data.certifications,
      slug,
      status: "PENDING",
    },
  });

  // Update user role to VENDOR
  await prisma.user.update({
    where: { id: userId },
    data: { role: "VENDOR" },
  });

  return NextResponse.json(vendor, { status: 201 });
}

// Get own vendor profile
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const vendor = await prisma.vendorProfile.findUnique({
    where: { userId: session.user.id },
    include: {
      products: {
        take: 5,
        orderBy: { createdAt: "desc" },
        select: { id: true, name: true, status: true, price: true },
      },
    },
  });

  if (!vendor) return NextResponse.json({ error: "Vendor profile not found" }, { status: 404 });
  return NextResponse.json(vendor);
}

// Update vendor profile
export async function PATCH(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const vendor = await prisma.vendorProfile.findUnique({ where: { userId: session.user.id } });
  if (!vendor) return NextResponse.json({ error: "Vendor profile not found" }, { status: 404 });

  const body = await req.json() as unknown;
  const parsed = vendorApplicationSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input", issues: parsed.error.flatten() }, { status: 400 });
  }

  const updated = await prisma.vendorProfile.update({
    where: { id: vendor.id },
    data: parsed.data,
  });

  return NextResponse.json(updated);
}
