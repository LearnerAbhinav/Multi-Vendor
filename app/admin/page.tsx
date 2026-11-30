import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/index";
import { Users, ShoppingBag, Package, Store, AlertCircle, TrendingUp } from "lucide-react";

export const metadata = { title: "Admin Dashboard" };

export default async function AdminDashboardPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") redirect("/");

  const [
    totalUsers,
    totalVendors,
    pendingVendors,
    totalProducts,
    totalOrders,
    totalRevenue,
    recentVendors,
    recentOrders,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.vendorProfile.count({ where: { status: "APPROVED" } }),
    prisma.vendorProfile.count({ where: { status: "PENDING" } }),
    prisma.product.count({ where: { status: "ACTIVE" } }),
    prisma.order.count(),
    prisma.order.aggregate({ _sum: { grandTotal: true } }),
    prisma.vendorProfile.findMany({
      where: { status: "PENDING" },
      take: 5,
      orderBy: { createdAt: "desc" },
      include: { user: { select: { name: true, email: true } } },
    }),
    prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { name: true, email: true } },
        items: { select: { totalPrice: true } },
      },
    }),
  ]);

  const stats = [
    { icon: Users, label: "Total Users", value: totalUsers, color: "blue", href: "/admin/users" },
    { icon: Store, label: "Active Vendors", value: totalVendors, color: "forest", href: "/admin/vendors" },
    { icon: Package, label: "Active Products", value: totalProducts, color: "purple", href: "/admin/products" },
    { icon: ShoppingBag, label: "Total Orders", value: totalOrders, color: "orange", href: "/admin/orders" },
    {
      icon: TrendingUp,
      label: "Total Revenue",
      value: formatPrice(totalRevenue._sum.grandTotal ?? 0),
      color: "forest",
      href: "/admin/orders",
    },
    {
      icon: AlertCircle,
      label: "Pending Applications",
      value: pendingVendors,
      color: pendingVendors > 0 ? "red" : "gray",
      href: "/admin/vendors?status=PENDING",
    },
  ];

  const colorMap: Record<string, string> = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-[#EEF4F0] text-[#2D5A3D]",
    forest: "bg-[#EEF4F0] text-[#2D5A3D]",
    purple: "bg-purple-50 text-purple-600",
    orange: "bg-orange-50 text-orange-600",
    red: "bg-red-50 text-red-600",
    gray: "bg-gray-50 text-gray-600",
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        {pendingVendors > 0 && (
          <Link href="/admin/vendors?status=PENDING">
            <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-lg px-4 py-2 text-sm text-amber-800">
              <AlertCircle className="h-4 w-4" />
              {pendingVendors} vendor application{pendingVendors > 1 ? "s" : ""} pending review
            </div>
          </Link>
        )}
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-10">
        {stats.map(({ icon: Icon, label, value, color, href }) => (
          <Link
            key={label}
            href={href}
            className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow"
          >
            <div className={`inline-flex rounded-full p-2.5 mb-3 ${colorMap[color]}`}>
              <Icon className="h-5 w-5" />
            </div>
            <div className="text-xl font-bold text-gray-900">{value}</div>
            <div className="text-xs text-gray-500 mt-0.5">{label}</div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Vendor Applications */}
        <div className="bg-white rounded-xl border border-gray-200">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Pending Vendor Applications</h2>
            <Link href="/admin/vendors" className="text-xs text-[#B85D3B] hover:underline">View all</Link>
          </div>
          <div className="p-4">
            {recentVendors.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-6">No pending applications 🎉</p>
            ) : (
              <div className="space-y-3">
                {recentVendors.map((v) => (
                  <div key={v.id} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{v.storeName}</p>
                      <p className="text-xs text-gray-500">{v.user.email}</p>
                    </div>
                    <Link href={`/admin/vendors/${v.id}`}>
                      <Button size="sm" variant="outline">Review</Button>
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="bg-white rounded-xl border border-gray-200">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Recent Orders</h2>
            <Link href="/admin/orders" className="text-xs text-[#B85D3B] hover:underline">View all</Link>
          </div>
          <div className="p-4">
            {recentOrders.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-6">No orders yet</p>
            ) : (
              <div className="space-y-3">
                {recentOrders.map((order) => (
                  <div key={order.id} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
                    <div>
                      <p className="text-sm font-medium text-gray-900">#{order.id.slice(-8).toUpperCase()}</p>
                      <p className="text-xs text-gray-500">{order.user.name ?? order.user.email}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-bold text-gray-900">{formatPrice(order.grandTotal)}</span>
                      <div>
                        <Badge
                          variant={
                            order.status === "DELIVERED" ? "success" :
                            order.status === "CANCELLED" ? "error" : "info"
                          }
                          className="text-xs"
                        >
                          {order.status}
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick links */}
      <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { href: "/admin/vendors", label: "Manage Vendors", icon: Store },
          { href: "/admin/users", label: "Manage Users", icon: Users },
          { href: "/admin/products", label: "Manage Products", icon: Package },
          { href: "/admin/categories", label: "Manage Categories", icon: ShoppingBag },
        ].map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="flex items-center gap-3 bg-white border border-stone-200 rounded-xl p-4 hover:bg-[#EEF4F0] hover:border-[#C8DCD0] transition-colors"
          >
            <Icon className="h-5 w-5 text-[#2D5A3D]" />
            <span className="text-sm font-medium text-gray-800">{label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
