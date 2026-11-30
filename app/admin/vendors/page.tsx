"use client";

import { useState, useEffect } from "react";
import { Badge, Spinner } from "@/components/ui/index";
import { Button } from "@/components/ui/button";
import { CheckCircle, XCircle, Clock } from "lucide-react";

type Vendor = {
  id: string;
  storeName: string;
  slug: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";
  description: string;
  sustainabilityStatement: string;
  certifications: string[];
  city: string;
  user: { name: string; email: string };
};

export default function AdminVendorsPage() {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  async function loadVendors() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/vendors");
      const data = await res.json() as { vendors: Vendor[] };
      setVendors(data.vendors || []);
    } catch {
      setVendors([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadVendors();
  }, []);

  async function handleStatusChange(id: string, status: "APPROVED" | "REJECTED") {
    setActionLoading(id);
    try {
      await fetch(`/api/admin/vendors/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      await loadVendors();
    } catch {
      alert("Failed to update status");
    } finally {
      setActionLoading(null);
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
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Vendor Application Review & Management</h1>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="divide-y divide-gray-200">
          {vendors.length === 0 ? (
            <div className="p-8 text-center text-gray-500">No vendor applications recorded.</div>
          ) : (
            vendors.map((vendor) => (
              <div key={vendor.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2 max-w-2xl">
                  <div className="flex items-center gap-3">
                    <h2 className="text-lg font-bold text-gray-900">{vendor.storeName}</h2>
                    <Badge
                      variant={
                        vendor.status === "APPROVED"
                          ? "success"
                          : vendor.status === "PENDING"
                          ? "warning"
                          : "error"
                      }
                    >
                      {vendor.status}
                    </Badge>
                  </div>

                  <p className="text-xs text-gray-500">
                    Applicant: {vendor.user.name || "N/A"} ({vendor.user.email}) • {vendor.city || "India"}
                  </p>

                  <p className="text-sm text-gray-700">{vendor.description}</p>

                  <div className="bg-[#EEF4F0] rounded-lg p-3 border border-[#C8DCD0] text-xs text-[#2D5A3D]">
                    <span className="font-semibold block mb-0.5">🌱 Sustainability Statement:</span>
                    {vendor.sustainabilityStatement}
                  </div>

                  {vendor.certifications?.length > 0 && (
                    <div className="flex items-center gap-1.5 text-xs text-gray-600">
                      <span className="font-medium">Certifications:</span>
                      {vendor.certifications.join(", ")}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  {vendor.status === "PENDING" && (
                    <>
                      <Button
                        size="sm"
                        onClick={() => handleStatusChange(vendor.id, "APPROVED")}
                        loading={actionLoading === vendor.id}
                        className="bg-[#2D5A3D] hover:bg-[#234730] text-white gap-1.5"
                      >
                        <CheckCircle className="h-4 w-4" /> Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleStatusChange(vendor.id, "REJECTED")}
                        loading={actionLoading === vendor.id}
                        className="gap-1.5"
                      >
                        <XCircle className="h-4 w-4" /> Reject
                      </Button>
                    </>
                  )}

                  {vendor.status === "APPROVED" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleStatusChange(vendor.id, "REJECTED")}
                      loading={actionLoading === vendor.id}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                    >
                      Suspend
                    </Button>
                  )}

                  {vendor.status === "REJECTED" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleStatusChange(vendor.id, "APPROVED")}
                      loading={actionLoading === vendor.id}
                    >
                      Re-approve
                    </Button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
