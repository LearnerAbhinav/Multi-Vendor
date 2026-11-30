import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;

  const vendor = await prisma.vendorProfile.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, name: true, email: true, createdAt: true } },
      products: {
        take: 10,
        orderBy: { createdAt: "desc" },
        select: { id: true, name: true, price: true, status: true },
      },
      _count: { select: { products: true } },
    },
  });

  if (!vendor) {
    return NextResponse.json({ error: "Vendor not found" }, { status: 404 });
  }

  return NextResponse.json({ vendor });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const body = (await req.json()) as {
    status: "APPROVED" | "REJECTED" | "SUSPENDED";
    adminNotes?: string;
  };

  if (!["APPROVED", "REJECTED", "SUSPENDED"].includes(body.status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const vendor = await prisma.vendorProfile.update({
    where: { id },
    data: {
      status: body.status,
      adminNotes: body.adminNotes,
    },
    include: { user: { select: { id: true, email: true } } },
  });

  return NextResponse.json(vendor);
}
