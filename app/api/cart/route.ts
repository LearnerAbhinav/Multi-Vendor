import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const cart = await prisma.cart.findUnique({
    where: { userId: session.user.id },
    include: {
      items: {
        include: {
          product: {
            include: {
              images: { where: { isPrimary: true }, take: 1 },
              vendor: { select: { storeName: true, slug: true } },
              inventory: true,
            },
          },
        },
      },
    },
  });

  return NextResponse.json(cart ?? { items: [] });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = session.user.id;

  const body = await req.json() as { productId: string; quantity: number };
  const { productId, quantity } = body;

  if (!productId || typeof quantity !== "number" || quantity < 1) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  // Check product availability
  const product = await prisma.product.findUnique({
    where: { id: productId, status: "ACTIVE" },
    include: { inventory: true, vendor: true },
  });

  if (!product || product.vendor.status !== "APPROVED") {
    return NextResponse.json({ error: "Product not available" }, { status: 404 });
  }

  if (product.inventory) {
    const available = product.inventory.quantity - product.inventory.reservedQuantity;
    if (!product.inventory.allowBackorder && available < quantity) {
      return NextResponse.json(
        { error: `Only ${available} units available` },
        { status: 400 }
      );
    }
  }

  // Upsert cart
  const cart = await prisma.cart.upsert({
    where: { userId },
    create: { userId },
    update: {},
  });

  // Upsert item
  const item = await prisma.cartItem.upsert({
    where: { cartId_productId: { cartId: cart.id, productId } },
    create: { cartId: cart.id, productId, quantity },
    update: { quantity: { increment: quantity } },
  });

  return NextResponse.json(item, { status: 201 });
}

export async function DELETE(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = session.user.id;

  const url = new URL(req.url);
  const productId = url.searchParams.get("productId");

  if (!productId) {
    // Clear entire cart
    const cart = await prisma.cart.findUnique({ where: { userId } });
    if (cart) {
      await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
    }
    return NextResponse.json({ message: "Cart cleared" });
  }

  const cart = await prisma.cart.findUnique({ where: { userId } });
  if (!cart) return NextResponse.json({ error: "Cart not found" }, { status: 404 });

  await prisma.cartItem.deleteMany({
    where: { cartId: cart.id, productId },
  });

  return NextResponse.json({ message: "Item removed" });
}
