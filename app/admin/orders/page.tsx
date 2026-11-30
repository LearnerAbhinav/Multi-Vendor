import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatPrice, formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/index";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ShoppingBag, ArrowLeft, FileText } from "lucide-react";

export const metadata = { title: "Orders Oversight — Admin" };

export default async function AdminOrdersPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") redirect("/");

  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { name: true, email: true } },
      items: true,
      address: true,
    },
    take: 50,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Platform Orders Oversight</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Monitor real-time customer purchases, tax breakdowns, and fulfillment status across all vendors.
          </p>
        </div>
        <Link href="/admin">
          <Button variant="outline" size="sm" className="gap-1.5">
            <ArrowLeft className="h-4 w-4" /> Back to Dashboard
          </Button>
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-xs">
        {orders.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <ShoppingBag className="mx-auto h-12 w-12 text-gray-300 mb-2" />
            <p className="font-semibold text-gray-900 text-sm">No orders recorded yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-gray-600">
              <thead className="bg-gray-50 text-[11px] font-bold text-gray-700 uppercase border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3.5">Order ID</th>
                  <th className="px-6 py-3.5">Customer</th>
                  <th className="px-6 py-3.5">Items</th>
                  <th className="px-6 py-3.5">Destination</th>
                  <th className="px-6 py-3.5">Subtotal</th>
                  <th className="px-6 py-3.5">Total Payable</th>
                  <th className="px-6 py-3.5">Payment</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5">Date</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orders.map((o) => (
                  <tr key={o.id} className="hover:bg-gray-50/50">
                    <td className="px-6 py-4 font-mono font-bold text-gray-900">
                      #{o.id.slice(-8).toUpperCase()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-gray-900">{o.user.name || "N/A"}</div>
                      <div className="text-[11px] text-gray-400">{o.user.email}</div>
                    </td>
                    <td className="px-6 py-4">
                      {o.items.length} item{o.items.length > 1 ? "s" : ""}
                    </td>
                    <td className="px-6 py-4">
                      {o.address ? `${o.address.city}, ${o.address.state}` : "Direct"}
                    </td>
                    <td className="px-6 py-4 font-medium">{formatPrice(o.subtotal)}</td>
                    <td className="px-6 py-4 font-bold text-gray-900">{formatPrice(o.grandTotal)}</td>
                    <td className="px-6 py-4 font-mono text-[11px] uppercase">
                      {o.paymentMethod || "COD"} ({o.paymentStatus})
                    </td>
                    <td className="px-6 py-4">
                      <Badge
                        variant={
                          o.status === "DELIVERED"
                            ? "success"
                            : o.status === "CANCELLED"
                            ? "error"
                            : "info"
                        }
                        className="text-[10px]"
                      >
                        {o.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-gray-400">{formatDate(o.createdAt)}</td>
                    <td className="px-6 py-4 text-right">
                      <Link href={`/customer/orders/${o.id}/invoice`}>
                        <Button variant="ghost" size="sm" className="gap-1.5 text-xs text-[#2D5A3D] hover:text-[#B85D3B]">
                          <FileText className="h-3.5 w-3.5" /> Invoice
                        </Button>
                      </Link>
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
