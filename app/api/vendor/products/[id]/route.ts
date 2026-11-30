import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { productSchema } from "@/lib/validations";

// GET single vendor product
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const vendor = await prisma.vendorProfile.findUnique({ where: { userId: session.user.id } });
  if (!vendor) return NextResponse.json({ error: "Not a vendor" }, { status: 403 });

  const product = await prisma.product.findUnique({
    where: { id, vendorId: vendor.id },
    include: { sustainability: true, inventory: true, images: true, category: true },
  });

  if (!product) return NextResponse.json({ error: "Product not found" }, { status: 404 });
  return NextResponse.json(product);
}

// UPDATE product
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const vendor = await prisma.vendorProfile.findUnique({ where: { userId: session.user.id } });
  if (!vendor) return NextResponse.json({ error: "Not a vendor" }, { status: 403 });

  const existing = await prisma.product.findUnique({ where: { id, vendorId: vendor.id } });
  if (!existing) return NextResponse.json({ error: "Product not found" }, { status: 404 });

  const body = await req.json() as unknown;
  const parsed = productSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input", issues: parsed.error.flatten() }, { status: 400 });
  }

  const {
    materials, packaging, origin, certifications, carbonFootprint,
    lifespan, endOfLife, vendorClaims,
    quantity, trackInventory, allowBackorder, lowStockAlert,
    ...productData
  } = parsed.data;

  const product = await prisma.product.update({
    where: { id },
    data: {
      ...productData,
      ...(materials !== undefined && {
        sustainability: {
          upsert: {
            create: { materials, packaging, origin, certifications, carbonFootprint, lifespan, endOfLife, vendorClaims: vendorClaims ?? [] },
            update: { materials, packaging, origin, certifications, carbonFootprint, lifespan, endOfLife, vendorClaims: vendorClaims ?? [] },
          },
        },
      }),
      ...(quantity !== undefined && {
        inventory: {
          upsert: {
            create: { quantity, trackInventory: trackInventory ?? true, allowBackorder: allowBackorder ?? false, lowStockAlert: lowStockAlert ?? 5 },
            update: { quantity, trackInventory, allowBackorder, lowStockAlert },
          },
        },
      }),
    },
    include: { sustainability: true, inventory: true },
  });

  return NextResponse.json(product);
}

// DELETE product
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const vendor = await prisma.vendorProfile.findUnique({ where: { userId: session.user.id } });
  if (!vendor) return NextResponse.json({ error: "Not a vendor" }, { status: 403 });

  const existing = await prisma.product.findUnique({ where: { id, vendorId: vendor.id } });
  if (!existing) return NextResponse.json({ error: "Product not found" }, { status: 404 });

  await prisma.product.update({
    where: { id },
    data: { status: "INACTIVE" },
  });

  return NextResponse.json({ message: "Product deactivated" });
}
