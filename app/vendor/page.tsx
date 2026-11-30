import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { Badge } from "@/components/ui/index";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/index";
import Link from "next/link";
import { Package, DollarSign, ShoppingBag, Plus, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Vendor Dashboard" };

export default async function VendorDashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/auth/login");
  if (session.user.role !== "VENDOR" && session.user.role !== "ADMIN") redirect("/");

  const vendor = await prisma.vendorProfile.findUnique({
    where: { userId: session.user.id },
    include: {
      products: {
        orderBy: { createdAt: "desc" },
        take: 5,
        include: {
          images: { where: { isPrimary: true }, take: 1 },
          inventory: true,
          reviews: { select: { rating: true } },
          category: { select: { name: true } },
        },
      },
    },
  });

  if (!vendor) redirect("/vendor/apply");

  // Recent orders for this vendor's products
  const recentOrders = await prisma.orderItem.findMany({
    where: { vendorId: vendor.id },
    orderBy: { createdAt: "desc" },
    take: 5,
    include: {
      order: {
        select: { id: true, status: true, createdAt: true, user: { select: { name: true, email: true } } },
      },
    },
  });

  const productCount = await prisma.product.count({ where: { vendorId: vendor.id, status: "ACTIVE" } });

  const statusVariant: Record<string, string> = {
    PENDING: "warning",
    APPROVED: "success",
    REJECTED: "error",
    SUSPENDED: "error",
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{vendor.storeName}</h1>
          <div className="flex items-center gap-2 mt-1">
            <Badge variant={statusVariant[vendor.status] as "default" | "success" | "warning" | "error" | "info" ?? "default"}>
              {vendor.status}
            </Badge>
            {vendor.status === "PENDING" && (
              <span className="text-xs text-gray-500">Your application is under review.</span>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <Link href="/vendor/products/new">
            <Button className="gap-2"><Plus className="h-4 w-4" /> Add Product</Button>
          </Link>
          <Link href="/vendor/settings">
            <Button variant="outline" size="icon"><Settings className="h-4 w-4" /></Button>
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {[
          { icon: Package, label: "Active Products", value: productCount, color: "text-blue-600" },
          { icon: ShoppingBag, label: "Total Orders", value: vendor.totalOrders, color: "text-purple-600" },
          { icon: DollarSign, label: "Total Revenue", value: formatPrice(vendor.totalSales), color: "text-[#2D5A3D]" },
        ].map(({ icon: Icon, label, value, color }) => (
          <Card key={label}>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className={`${color} bg-gray-50 rounded-full p-3`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">{label}</p>
                  <p className="text-2xl font-bold text-gray-900">{value}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Products */}
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Recent Products</CardTitle>
            <Link href="/vendor/products" className="text-sm text-[#B85D3B] hover:underline">View all</Link>
          </CardHeader>
          <CardContent>
            {vendor.products.length === 0 ? (
              <div className="text-center py-8">
                <Package className="mx-auto h-10 w-10 text-gray-200 mb-3" />
                <p className="text-sm text-gray-500 mb-4">No products yet. Add your first product!</p>
                <Link href="/vendor/products/new">
                  <Button size="sm" className="gap-1"><Plus className="h-3.5 w-3.5" /> Add Product</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {vendor.products.map((product) => {
                  const statusColors: Record<string, string> = {
                    ACTIVE: "text-[#2D5A3D] bg-[#EEF4F0]",
                    DRAFT: "text-gray-500 bg-gray-50",
                    PENDING_REVIEW: "text-amber-700 bg-amber-50",
                    INACTIVE: "text-red-600 bg-red-50",
                    REJECTED: "text-red-700 bg-red-50",
                  };
                  return (
                    <div key={product.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                      <div>
                        <Link href={`/vendor/products/${product.id}/edit`} className="text-sm font-medium text-gray-900 hover:text-[#B85D3B]">
                          {product.name}
                        </Link>
                        <div className="text-xs text-gray-500">{product.category.name}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-medium text-gray-900">{formatPrice(product.price)}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[product.status] ?? "text-gray-500 bg-gray-50"}`}>
                          {product.status}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Orders */}
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Recent Orders</CardTitle>
            <Link href="/vendor/orders" className="text-sm text-[#B85D3B] hover:underline">View all</Link>
          </CardHeader>
          <CardContent>
            {recentOrders.length === 0 ? (
              <div className="text-center py-8">
                <ShoppingBag className="mx-auto h-10 w-10 text-gray-200 mb-3" />
                <p className="text-sm text-gray-500">No orders yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentOrders.map((item) => (
                  <div key={item.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                    <div>
                      <p className="text-sm font-medium text-gray-900 line-clamp-1">{item.productName}</p>
                      <p className="text-xs text-gray-500">{item.order.user.name ?? item.order.user.email}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-medium">{formatPrice(item.totalPrice)}</span>
                      <div className="text-xs text-gray-400">{item.order.status}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
