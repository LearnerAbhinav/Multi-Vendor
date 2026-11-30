import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { checkoutSchema } from "@/lib/validations";

interface OrderItemPayload {
  productId: string;
  vendorId: string;
  productName: string;
  productSlug: string;
  imageUrl: string | null;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const url = new URL(req.url);
  const page = Math.max(1, parseInt(url.searchParams.get("page") ?? "1"));
  const limit = Math.min(20, parseInt(url.searchParams.get("limit") ?? "10"));

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        items: {
          include: { product: { include: { images: { where: { isPrimary: true }, take: 1 } } } },
        },
        address: true,
      },
    }),
    prisma.order.count({ where: { userId: session.user.id } }),
  ]);

  return NextResponse.json({ orders, total, page, pages: Math.ceil(total / limit) });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = session.user.id;

  const body = await req.json() as unknown;
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input", issues: parsed.error.flatten() }, { status: 400 });
  }

  const { addressId, paymentMethod, notes } = parsed.data;

  // Verify address belongs to user
  const address = await prisma.address.findUnique({
    where: { id: addressId, userId },
  });
  if (!address) {
    return NextResponse.json({ error: "Address not found" }, { status: 404 });
  }

  // Get cart
  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        include: {
          product: {
            include: {
              inventory: true,
              vendor: true,
              images: { where: { isPrimary: true }, take: 1 },
            },
          },
        },
      },
    },
  });

  if (!cart || cart.items.length === 0) {
    return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
  }

  // Validate stock and calculate totals (server-side only)
  const orderItems: OrderItemPayload[] = [];
  let subtotal = 0;

  for (const item of cart.items) {
    const product = item.product;
    if (product.status !== "ACTIVE" || product.vendor.status !== "APPROVED") {
      return NextResponse.json(
        { error: `Product "${product.name}" is no longer available` },
        { status: 400 }
      );
    }

    if (product.inventory) {
      const available = product.inventory.quantity - product.inventory.reservedQuantity;
      if (!product.inventory.allowBackorder && available < item.quantity) {
        return NextResponse.json(
          { error: `Insufficient stock for "${product.name}"` },
          { status: 400 }
        );
      }
    }

    const unitPrice = Number(product.price);
    const totalPrice = unitPrice * item.quantity;
    subtotal += totalPrice;

    orderItems.push({
      productId: product.id,
      vendorId: product.vendorId,
      productName: product.name,
      productSlug: product.slug,
      imageUrl: product.images[0]?.url ?? null,
      quantity: item.quantity,
      unitPrice,
      totalPrice,
    });
  }

  const shippingTotal = subtotal >= 500 ? 0 : 49; // Free shipping over ₹500
  const taxTotal = Math.round(subtotal * 0.18 * 100) / 100; // 18% GST
  const grandTotal = subtotal + shippingTotal + taxTotal;

  // Create order and update inventory in a transaction
  const order = await prisma.$transaction(async (tx) => {
    const newOrder = await tx.order.create({
      data: {
        userId,
        addressId,
        status: "CONFIRMED",
        subtotal,
        shippingTotal,
        taxTotal,
        grandTotal,
        paymentMethod,
        paymentStatus: paymentMethod === "cod" ? "pending" : "paid",
        notes,
        items: { create: orderItems },
      },
      include: { items: true, address: true },
    });

    // Reserve inventory
    for (const item of cart.items) {
      if (item.product.inventory) {
        await tx.inventory.update({
          where: { productId: item.productId },
          data: { reservedQuantity: { increment: item.quantity } },
        });
      }
    }

    // Update vendor stats
    const vendorIds = [...new Set(orderItems.map((i) => i.vendorId))];
    for (const vendorId of vendorIds) {
      const vendorTotal = orderItems
        .filter((i) => i.vendorId === vendorId)
        .reduce((s, i) => s + i.totalPrice, 0);

      await tx.vendorProfile.update({
        where: { id: vendorId },
        data: {
          totalOrders: { increment: 1 },
          totalSales: { increment: vendorTotal },
        },
      });
    }

    // Clear cart
    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

    return newOrder;
  });

  return NextResponse.json(order, { status: 201 });
}
