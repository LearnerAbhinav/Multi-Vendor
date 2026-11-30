"use client";

import { useState, useEffect, useCallback } from "react";
import { formatDate, formatPrice } from "@/lib/utils";
import { Badge, Spinner } from "@/components/ui/index";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import Image from "next/image";
import { Package, Leaf, FileText } from "lucide-react";

type Order = {
  id: string;
  status: string;
  grandTotal: number;
  createdAt: string;
  items: {
    id: string;
    productName: string;
    productSlug: string;
    quantity: number;
    unitPrice: number;
    imageUrl?: string;
  }[];
  address?: {
    fullName: string;
    city: string;
    state: string;
  } | null;
};

const statusVariant: Record<string, "default" | "success" | "warning" | "error" | "info"> = {
  PENDING: "warning",
  CONFIRMED: "info",
  PROCESSING: "info",
  SHIPPED: "info",
  DELIVERED: "success",
  CANCELLED: "error",
  REFUNDED: "default",
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`/api/orders?page=${page}`);
    const data = await res.json() as { orders: Order[]; pages: number };
    setOrders(data.orders ?? []);
    setTotalPages(data.pages ?? 1);
    setLoading(false);
  }, [page]);

  useEffect(() => { void fetchOrders(); }, [fetchOrders]);

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Spinner className="h-8 w-8" />
    </div>
  );

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">My Orders</h1>

      {orders.length === 0 ? (
        <div className="text-center py-20">
          <Package className="mx-auto h-14 w-14 text-gray-200 mb-4" />
          <h2 className="text-lg font-semibold text-gray-700 mb-2">No orders yet</h2>
          <p className="text-gray-500 mb-6">When you place orders, they&apos;ll appear here.</p>
          <Link href="/products"><Button className="gap-2"><Leaf className="h-4 w-4" /> Shop Now</Button></Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 bg-gray-50 border-b border-gray-200">
                <div>
                  <span className="text-xs text-gray-500">Order #{order.id.slice(-8).toUpperCase()}</span>
                  <div className="text-xs text-gray-400 mt-0.5">{formatDate(order.createdAt)}</div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={statusVariant[order.status] ?? "default"}>
                    {order.status}
                  </Badge>
                  <span className="font-bold text-gray-900">{formatPrice(order.grandTotal)}</span>
                  <Link href={`/customer/orders/${order.id}/invoice`}>
                    <Button variant="outline" size="sm" className="gap-1.5 text-xs py-1 h-8">
                      <FileText className="h-3.5 w-3.5 text-[#B85D3B]" />
                      Invoice
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="px-6 py-4 space-y-3">
                {order.items.map((item) => (
                  <div key={item.id} className="flex items-center gap-3">
                    <div className="relative h-14 w-14 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                      {item.imageUrl ? (
                        <Image src={item.imageUrl} alt={item.productName} fill className="object-cover" />
                      ) : (
                        <Leaf className="h-7 w-7 text-gray-200 absolute inset-0 m-auto" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <Link href={`/products/${item.productSlug}`} className="text-sm font-medium text-gray-900 hover:text-[#B85D3B] line-clamp-1">
                        {item.productName}
                      </Link>
                      <div className="text-xs text-gray-500">
                        {item.quantity} × {formatPrice(item.unitPrice)}
                      </div>
                    </div>
                    <span className="text-sm font-medium">{formatPrice(item.quantity * item.unitPrice)}</span>
                  </div>
                ))}

                {order.address && (
                  <p className="text-xs text-gray-500 pt-2 border-t border-gray-100">
                    Delivering to {order.address.fullName}, {order.address.city}, {order.address.state}
                  </p>
                )}
              </div>
            </div>
          ))}

          {totalPages > 1 && (
            <div className="flex justify-center gap-3 pt-4">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
              <span className="text-sm text-gray-500 self-center">Page {page} of {totalPages}</span>
              <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
