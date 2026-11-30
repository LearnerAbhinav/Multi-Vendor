import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

function requireAdmin(role?: string) {
  return role !== "ADMIN";
}

// Admin: list all vendor applications
export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user || requireAdmin(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const url = new URL(req.url);
  const status = url.searchParams.get("status") ?? undefined;
  const page = Math.max(1, parseInt(url.searchParams.get("page") ?? "1"));

  const where = status ? { status: status as "PENDING" | "APPROVED" | "REJECTED" } : {};

  const [vendors, total] = await Promise.all([
    prisma.vendorProfile.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * 20,
      take: 20,
      include: {
        user: { select: { name: true, email: true } },
        products: { select: { id: true }, take: 1 },
      },
    }),
    prisma.vendorProfile.count({ where }),
  ]);

  return NextResponse.json({ vendors, total, page });
}
