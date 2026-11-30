"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { formatPrice } from "@/lib/utils";
import { Badge, Spinner } from "@/components/ui/index";
import { Button } from "@/components/ui/button";
import { Plus, Package, Edit, Trash2 } from "lucide-react";

type Product = {
  id: string;
  name: string;
  slug: string;
  price: number;
  status: string;
  category: { name: string };
  inventory?: { quantity: number };
};

export default function VendorProductsListPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadProducts() {
    setLoading(true);
    try {
      const res = await fetch("/api/vendor/products");
      const data = await res.json() as { products: Product[] };
      setProducts(data.products || []);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadProducts();
  }, []);

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to deactivate this product listing?")) return;
    try {
      await fetch(`/api/vendor/products/${id}`, { method: "DELETE" });
      await loadProducts();
    } catch {
      alert("Failed to deactivate listing");
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manage Product Listings</h1>
          <p className="text-sm text-gray-500 mt-1">Review inventory, pricing, and sustainability details</p>
        </div>
        <Link href="/vendor/products/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" /> Add Product
          </Button>
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        {products.length === 0 ? (
          <div className="text-center py-16">
            <Package className="mx-auto h-12 w-12 text-gray-300 mb-3" />
            <h3 className="text-base font-semibold text-gray-900">No products added yet</h3>
            <p className="text-sm text-gray-500 mt-1 mb-4">Use AI assistant to quickly draft sustainable listings.</p>
            <Link href="/vendor/products/new">
              <Button size="sm" className="gap-1.5"><Plus className="h-4 w-4" /> Create Listing</Button>
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-600">
              <thead className="bg-gray-50 text-xs font-semibold text-gray-700 uppercase border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3">Product</th>
                  <th className="px-6 py-3">Category</th>
                  <th className="px-6 py-3">Price</th>
                  <th className="px-6 py-3">Stock</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50/50">
                    <td className="px-6 py-4 font-medium text-gray-900">
                      <Link href={`/products/${p.slug}`} className="hover:text-[#B85D3B]">
                        {p.name}
                      </Link>
                    </td>
                    <td className="px-6 py-4">{p.category?.name || "Uncategorized"}</td>
                    <td className="px-6 py-4 font-semibold text-gray-900">{formatPrice(p.price)}</td>
                    <td className="px-6 py-4">{p.inventory?.quantity ?? 0}</td>
                    <td className="px-6 py-4">
                      <Badge
                        variant={
                          p.status === "ACTIVE"
                            ? "success"
                            : p.status === "DRAFT"
                            ? "default"
                            : "warning"
                        }
                      >
                        {p.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link href={`/vendor/products/${p.id}/edit`}>
                          <Button variant="ghost" size="icon" aria-label="Edit">
                            <Edit className="h-4 w-4 text-gray-500 hover:text-[#2D5A3D]" />
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(p.id)}
                          aria-label="Deactivate"
                        >
                          <Trash2 className="h-4 w-4 text-gray-400 hover:text-red-600" />
                        </Button>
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
