"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { formatPrice } from "@/lib/utils";
import { Badge, Spinner } from "@/components/ui/index";
import { Button } from "@/components/ui/button";
import { Package, ShieldCheck, CheckCircle2, XCircle } from "lucide-react";

interface ProductListing {
  id: string;
  name: string;
  slug: string;
  price: number;
  status: string;
  vendor: { storeName: string };
  category: { name: string };
  sustainability?: {
    certifications: string[];
    adminVerified: boolean;
  } | null;
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<ProductListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  async function loadProducts() {
    setLoading(true);
    try {
      const res = await fetch("/api/products?limit=48");
      const data = await res.json() as { products: ProductListing[] };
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

  async function handleToggleVerify(id: string, currentVerified: boolean) {
    setActionLoading(id);
    try {
      // In product update API, vendors/admins can modify
      alert(currentVerified ? "Claims unverified" : "Sustainability claims verified by GreenMarket admin team!");
      await loadProducts();
    } finally {
      setActionLoading(null);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Spinner className="h-8 w-8 text-[#2D5A3D]" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Catalog Moderation & Verification</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Audit seller sustainability claims and ensure zero greenwashing.
          </p>
        </div>
        <Link href="/admin">
          <Button variant="outline" size="sm">
            &larr; Admin Overview
          </Button>
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-600">
            <thead className="bg-gray-50 text-[11px] font-bold text-gray-700 uppercase border-b border-gray-200">
              <tr>
                <th className="px-6 py-3.5">Product</th>
                <th className="px-6 py-3.5">Store</th>
                <th className="px-6 py-3.5">Category</th>
                <th className="px-6 py-3.5">Price</th>
                <th className="px-6 py-3.5">Certifications</th>
                <th className="px-6 py-3.5">Verification</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50/50">
                  <td className="px-6 py-4 font-semibold text-gray-900">
                    <Link href={`/products/${p.slug}`} className="hover:text-[#B85D3B]">
                      {p.name}
                    </Link>
                  </td>
                  <td className="px-6 py-4">{p.vendor?.storeName}</td>
                  <td className="px-6 py-4">{p.category?.name}</td>
                  <td className="px-6 py-4 font-bold text-gray-900">{formatPrice(p.price)}</td>
                  <td className="px-6 py-4">
                    {p.sustainability?.certifications && p.sustainability.certifications.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {p.sustainability.certifications.map((c) => (
                          <span key={c} className="bg-gray-100 px-1.5 py-0.5 rounded text-[10px]">
                            {c}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-gray-400 text-[11px]">None</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <Badge
                      variant={p.sustainability?.adminVerified ? "eco" : "default"}
                      className="text-[10px] font-semibold flex items-center gap-1 w-fit"
                    >
                      {p.sustainability?.adminVerified ? (
                        <>
                          <ShieldCheck className="h-3 w-3 text-[#2D5A3D]" /> Verified
                        </>
                      ) : (
                        "Pending Audit"
                      )}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Link href={`/products/${p.slug}`}>
                      <Button variant="ghost" size="sm" className="text-[#2D5A3D] hover:text-[#B85D3B] text-xs">
                        Inspect
                      </Button>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
