"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Badge, Spinner } from "@/components/ui/index";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import { Users, ArrowLeft, Shield, Store, ShoppingBag } from "lucide-react";

interface AdminUserItem {
  id: string;
  name: string | null;
  email: string;
  role: "CUSTOMER" | "VENDOR" | "ADMIN";
  createdAt: string;
  _count: {
    orders: number;
    reviews: number;
  };
  vendorProfile?: {
    id: string;
    storeName: string;
    status: string;
  } | null;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadUsers() {
      try {
        const res = await fetch("/api/admin/users");
        if (res.ok) {
          const data = (await res.json()) as { users: AdminUserItem[] };
          setUsers(data.users || []);
        }
      } catch {
        setUsers([]);
      } finally {
        setLoading(false);
      }
    }
    void loadUsers();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Spinner className="h-8 w-8 text-[#2D5A3D]" />
      </div>
    );
  }

  const roleBadges: Record<string, { variant: "default" | "success" | "warning" | "error" | "info" | "eco"; label: string }> = {
    ADMIN: { variant: "error", label: "Admin" },
    VENDOR: { variant: "eco", label: "Vendor" },
    CUSTOMER: { variant: "default", label: "Customer" },
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link href="/admin">
              <Button variant="ghost" size="sm" className="gap-1 p-0 h-auto text-stone-500 hover:text-stone-900">
                <ArrowLeft className="h-3.5 w-3.5" /> Dashboard
              </Button>
            </Link>
          </div>
          <h1 className="text-2xl font-bold text-stone-900">Platform User Directory</h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Audit registered customer and seller accounts across the ecosystem.
          </p>
        </div>
        <div className="bg-white border border-stone-200 px-4 py-2 rounded-xl text-xs font-semibold text-stone-700">
          Total Registered Users: {users.length}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-stone-600">
            <thead className="bg-stone-50 text-[11px] font-bold text-stone-700 uppercase border-b border-stone-200">
              <tr>
                <th className="px-6 py-3.5">User</th>
                <th className="px-6 py-3.5">Email Address</th>
                <th className="px-6 py-3.5">Role</th>
                <th className="px-6 py-3.5">Associated Store</th>
                <th className="px-6 py-3.5 text-center">Orders Placed</th>
                <th className="px-6 py-3.5">Registration Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-stone-50/50 transition-colors">
                  <td className="px-6 py-4 font-semibold text-stone-900">
                    {u.name || "Anonymous User"}
                  </td>
                  <td className="px-6 py-4 font-mono text-stone-600">{u.email}</td>
                  <td className="px-6 py-4">
                    <Badge variant={roleBadges[u.role]?.variant ?? "default"} className="text-[10px]">
                      {roleBadges[u.role]?.label ?? u.role}
                    </Badge>
                  </td>
                  <td className="px-6 py-4">
                    {u.vendorProfile ? (
                      <span className="font-medium text-[#2D5A3D] flex items-center gap-1">
                        <Store className="h-3.5 w-3.5" /> {u.vendorProfile.storeName}
                      </span>
                    ) : (
                      <span className="text-stone-400">—</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-center font-bold text-stone-900">
                    {u._count.orders}
                  </td>
                  <td className="px-6 py-4 text-stone-400">{formatDate(u.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
