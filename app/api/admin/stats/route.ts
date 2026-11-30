import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const [
    totalUsers,
    totalVendors,
    pendingVendors,
    totalProducts,
    totalOrders,
    recentOrders,
    totalRevenue,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.vendorProfile.count(),
    prisma.vendorProfile.count({ where: { status: "PENDING" } }),
    prisma.product.count({ where: { status: "ACTIVE" } }),
    prisma.order.count(),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: {
        user: { select: { name: true, email: true } },
        items: { select: { totalPrice: true } },
      },
    }),
    prisma.order.aggregate({
      _sum: { grandTotal: true },
    }),
  ]);

  return NextResponse.json({
    stats: {
      totalUsers,
      totalVendors,
      pendingVendors,
      totalProducts,
      totalOrders,
      totalRevenue: totalRevenue._sum.grandTotal ?? 0,
    },
    recentOrders,
  });
}
