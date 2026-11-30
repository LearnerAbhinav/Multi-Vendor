"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { formatPrice, formatDate } from "@/lib/utils";
import { Badge, Spinner, Alert } from "@/components/ui/index";
import { Button } from "@/components/ui/button";
import { ShoppingBag, ArrowLeft, FileText, CheckCircle2, Truck, Package, Clock } from "lucide-react";

interface VendorOrderItem {
  id: string;
  productName: string;
  productSlug: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  createdAt: string;
  order: {
    id: string;
    status: string;
    createdAt: string;
    paymentMethod: string | null;
    paymentStatus: string;
    user: {
      name: string | null;
      email: string;
    };
    address: {
      fullName: string;
      city: string;
      state: string;
    } | null;
  };
  product: {
    id: string;
    name: string;
    slug: string;
    images: { url: string }[];
  };
}

const statusVariant: Record<string, "default" | "success" | "warning" | "error" | "info"> = {
  PENDING: "warning",
  CONFIRMED: "info",
  PROCESSING: "info",
  SHIPPED: "info",
  DELIVERED: "success",
  CANCELLED: "error",
  REFUNDED: "default",
};

export default function VendorOrdersPage() {
  const [items, setItems] = useState<VendorOrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const [filter, setFilter] = useState<string>("ALL");

  async function loadOrders() {
    setLoading(true);
    try {
      const res = await fetch("/api/vendor/orders");
      if (res.ok) {
        const data = (await res.json()) as { items: VendorOrderItem[] };
        setItems(data.items || []);
      }
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadOrders();
  }, []);

  async function handleStatusUpdate(orderId: string, newStatus: string) {
    setUpdatingId(orderId);
    setMessage(null);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) {
        throw new Error("Failed to update order status");
      }
      setMessage({ text: `Order updated to ${newStatus}`, type: "success" });
      await loadOrders();
    } catch (err) {
      setMessage({ text: (err as Error).message, type: "error" });
    } finally {
      setUpdatingId(null);
    }
  }

  const filteredItems = filter === "ALL" ? items : items.filter((i) => i.order.status === filter);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Spinner className="h-8 w-8 text-[#2D5A3D]" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link href="/vendor">
              <Button variant="ghost" size="sm" className="gap-1 p-0 h-auto text-stone-500 hover:text-stone-900">
                <ArrowLeft className="h-3.5 w-3.5" /> Dashboard
              </Button>
            </Link>
          </div>
          <h1 className="text-2xl font-bold text-stone-900">Vendor Orders & Fulfillment</h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Manage product dispatch, update tracking milestones, and access tax invoices.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 bg-white border border-stone-200 p-1 rounded-xl text-xs">
          {["ALL", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"].map((st) => (
            <button
              key={st}
              onClick={() => setFilter(st)}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                filter === st
                  ? "bg-[#2D5A3D] text-white shadow-xs"
                  : "text-stone-600 hover:text-stone-900 hover:bg-stone-100"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {message && (
        <Alert variant={message.type === "success" ? "success" : "error"} className="mb-6">
          {message.text}
        </Alert>
      )}

      {/* Orders Table */}
      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs">
        {filteredItems.length === 0 ? (
          <div className="p-16 text-center">
            <ShoppingBag className="mx-auto h-12 w-12 text-stone-300 mb-3" />
            <h3 className="text-base font-semibold text-stone-900">No orders found</h3>
            <p className="text-xs text-stone-500 mt-1">
              {filter === "ALL"
                ? "When customers purchase your sustainable items, they will appear here."
                : `No orders currently in ${filter} status.`}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-stone-600">
              <thead className="bg-stone-50 text-[11px] font-bold text-stone-700 uppercase border-b border-stone-200">
                <tr>
                  <th className="px-6 py-3.5">Order</th>
                  <th className="px-6 py-3.5">Item Details</th>
                  <th className="px-6 py-3.5">Customer / City</th>
                  <th className="px-6 py-3.5">Amount</th>
                  <th className="px-6 py-3.5">Payment</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Fulfillment Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-stone-50/60 transition-colors">
                    <td className="px-6 py-4">
                      <span className="font-mono font-bold text-stone-900 block">
                        #{item.order.id.slice(-8).toUpperCase()}
                      </span>
                      <span className="text-[11px] text-stone-400">{formatDate(item.order.createdAt)}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="relative h-10 w-10 rounded-lg overflow-hidden bg-stone-100 flex-shrink-0">
                          {item.product.images?.[0]?.url ? (
                            <Image
                              src={item.product.images[0].url}
                              alt={item.productName}
                              fill
                              className="object-cover"
                            />
                          ) : (
                            <Package className="h-5 w-5 text-stone-300 absolute inset-0 m-auto" />
                          )}
                        </div>
                        <div>
                          <Link
                            href={`/products/${item.productSlug}`}
                            className="font-semibold text-stone-900 hover:text-[#B85D3B] line-clamp-1"
                          >
                            {item.productName}
                          </Link>
                          <span className="text-[11px] text-stone-500">
                            Qty: <strong className="text-stone-700">{item.quantity}</strong> × {formatPrice(item.unitPrice)}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-stone-900">
                        {item.order.address?.fullName || item.order.user.name || "Customer"}
                      </div>
                      <div className="text-[11px] text-stone-500">
                        {item.order.address?.city || "India"}, {item.order.address?.state || ""}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-mono font-bold text-stone-900">
                      {formatPrice(item.totalPrice)}
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-mono text-[11px] uppercase block text-stone-700">
                        {item.order.paymentMethod || "COD"}
                      </span>
                      <span className="text-[10px] text-stone-400 uppercase">{item.order.paymentStatus}</span>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={statusVariant[item.order.status] ?? "default"} className="text-[10px]">
                        {item.order.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {item.order.status === "CONFIRMED" && (
                          <Button
                            size="sm"
                            variant="outline"
                            loading={updatingId === item.order.id}
                            onClick={() => handleStatusUpdate(item.order.id, "PROCESSING")}
                            className="text-xs h-7 px-2 border-stone-300 text-stone-700 hover:bg-stone-100"
                          >
                            <Clock className="h-3 w-3 mr-1 text-amber-600" /> Process
                          </Button>
                        )}

                        {item.order.status === "PROCESSING" && (
                          <Button
                            size="sm"
                            loading={updatingId === item.order.id}
                            onClick={() => handleStatusUpdate(item.order.id, "SHIPPED")}
                            className="text-xs h-7 px-2 bg-[#2D5A3D] hover:bg-[#234730] text-white"
                          >
                            <Truck className="h-3 w-3 mr-1" /> Ship Item
                          </Button>
                        )}

                        {item.order.status === "SHIPPED" && (
                          <Button
                            size="sm"
                            loading={updatingId === item.order.id}
                            onClick={() => handleStatusUpdate(item.order.id, "DELIVERED")}
                            className="text-xs h-7 px-2 bg-[#2D5A3D] hover:bg-[#234730] text-white"
                          >
                            <CheckCircle2 className="h-3 w-3 mr-1" /> Mark Delivered
                          </Button>
                        )}

                        <Link href={`/customer/orders/${item.order.id}/invoice`}>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-xs h-7 px-2 text-[#2D5A3D] hover:text-[#B85D3B]"
                          >
                            <FileText className="h-3.5 w-3.5 mr-1" /> Invoice
                          </Button>
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
