import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const vendor = await prisma.vendorProfile.findUnique({
    where: { userId: session.user.id },
  });

  if (!vendor && session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Vendor profile not found" }, { status: 404 });
  }

  const vendorId = vendor ? vendor.id : undefined;

  const url = new URL(req.url);
  const status = url.searchParams.get("status");

  const orderItems = await prisma.orderItem.findMany({
    where: {
      ...(vendorId ? { vendorId } : {}),
      ...(status ? { order: { status: status as any } } : {}),
    },
    orderBy: { createdAt: "desc" },
    include: {
      order: {
        include: {
          user: { select: { name: true, email: true } },
          address: true,
        },
      },
      product: {
        select: {
          id: true,
          name: true,
          slug: true,
          images: { where: { isPrimary: true }, take: 1 },
        },
      },
    },
  });

  return NextResponse.json({ items: orderItems });
}
