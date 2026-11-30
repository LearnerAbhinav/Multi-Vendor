import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, name: true, email: true } },
      address: true,
      items: {
        include: {
          product: {
            include: {
              vendor: {
                select: {
                  id: true,
                  storeName: true,
                  city: true,
                  state: true,
                  address: true,
                  email: true,
                  phone: true,
                },
              },
              sustainability: {
                select: {
                  certifications: true,
                  materials: true,
                  adminVerified: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  // Check authorization
  const isOwner = order.userId === session.user.id;
  const isAdmin = session.user.role === "ADMIN";
  let isVendor = false;

  if (session.user.role === "VENDOR") {
    const vendorProfile = await prisma.vendorProfile.findUnique({
      where: { userId: session.user.id },
    });
    if (vendorProfile && order.items.some((item) => item.vendorId === vendorProfile.id)) {
      isVendor = true;
    }
  }

  if (!isOwner && !isAdmin && !isVendor) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json({ order });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = (await req.json()) as { status: string; paymentStatus?: string };

  const validStatuses = [
    "PENDING",
    "CONFIRMED",
    "PROCESSING",
    "SHIPPED",
    "DELIVERED",
    "CANCELLED",
    "REFUNDED",
  ];

  if (body.status && !validStatuses.includes(body.status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true },
  });

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const isAdmin = session.user.role === "ADMIN";
  let isVendor = false;

  if (session.user.role === "VENDOR") {
    const vendorProfile = await prisma.vendorProfile.findUnique({
      where: { userId: session.user.id },
    });
    if (vendorProfile && order.items.some((item) => item.vendorId === vendorProfile.id)) {
      isVendor = true;
    }
  }

  if (!isAdmin && !isVendor) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const updated = await prisma.order.update({
    where: { id },
    data: {
      ...(body.status ? { status: body.status as any } : {}),
      ...(body.paymentStatus ? { paymentStatus: body.paymentStatus } : {}),
    },
  });

  return NextResponse.json({ order: updated });
}
