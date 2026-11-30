"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Badge, Spinner, Alert } from "@/components/ui/index";
import { Button } from "@/components/ui/button";
import { ArrowLeft, CheckCircle2, XCircle, Store, ShieldCheck, Mail, Phone, MapPin, Globe } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface VendorDetail {
  id: string;
  storeName: string;
  slug: string;
  description: string;
  sustainabilityStatement: string;
  website?: string | null;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  certifications: string[];
  status: "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";
  createdAt: string;
  user: {
    id: string;
    name: string | null;
    email: string;
    createdAt: string;
  };
  _count: {
    products: number;
  };
}

export default function AdminVendorReviewPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [vendor, setVendor] = useState<VendorDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  async function loadVendor() {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/vendors/${id}`);
      if (!res.ok) throw new Error("Vendor application not found");
      const data = (await res.json()) as { vendor: VendorDetail };
      setVendor(data.vendor);
    } catch (err) {
      setMessage({ text: (err as Error).message, type: "error" });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (id) void loadVendor();
  }, [id]);

  async function handleStatusChange(status: "APPROVED" | "REJECTED" | "SUSPENDED") {
    setActionLoading(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/vendors/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed to update status");
      setMessage({ text: `Vendor status successfully changed to ${status}`, type: "success" });
      await loadVendor();
    } catch (err) {
      setMessage({ text: (err as Error).message, type: "error" });
    } finally {
      setActionLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Spinner className="h-8 w-8 text-[#2D5A3D]" />
      </div>
    );
  }

  if (!vendor) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h2 className="text-xl font-bold text-stone-900 mb-2">Vendor Record Not Found</h2>
        <Button onClick={() => router.push("/admin/vendors")} className="mt-4 gap-2 bg-[#2D5A3D]">
          <ArrowLeft className="h-4 w-4" /> Back to Vendor Directory
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/vendors">
          <Button variant="ghost" size="icon" aria-label="Back">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-stone-900">{vendor.storeName}</h1>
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
          <p className="text-xs text-stone-500 mt-0.5">
            Application submitted on {formatDate(vendor.createdAt)} • Registered by {vendor.user.name || "N/A"} ({vendor.user.email})
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          {vendor.status === "PENDING" && (
            <>
              <Button
                loading={actionLoading}
                onClick={() => handleStatusChange("APPROVED")}
                className="bg-[#2D5A3D] hover:bg-[#234730] text-white gap-1.5"
                size="sm"
              >
                <CheckCircle2 className="h-4 w-4" /> Approve Seller
              </Button>
              <Button
                variant="destructive"
                loading={actionLoading}
                onClick={() => handleStatusChange("REJECTED")}
                className="gap-1.5"
                size="sm"
              >
                <XCircle className="h-4 w-4" /> Reject
              </Button>
            </>
          )}

          {vendor.status === "APPROVED" && (
            <Button
              variant="outline"
              loading={actionLoading}
              onClick={() => handleStatusChange("SUSPENDED")}
              className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
              size="sm"
            >
              Suspend Store
            </Button>
          )}

          {vendor.status === "REJECTED" && (
            <Button
              loading={actionLoading}
              onClick={() => handleStatusChange("APPROVED")}
              className="bg-[#2D5A3D] text-white"
              size="sm"
            >
              Re-approve Seller
            </Button>
          )}
        </div>
      </div>

      {message && (
        <Alert variant={message.type === "success" ? "success" : "error"} className="mb-6">
          {message.text}
        </Alert>
      )}

      <div className="space-y-6">
        {/* Sustainability & Compliance Dossier */}
        <div className="bg-[#EEF4F0] rounded-2xl border border-[#C8DCD0] p-6 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[#2D5A3D]">
            <ShieldCheck className="h-5 w-5" /> Sustainability Credentials & Ethical Charter
          </div>
          <p className="text-sm leading-relaxed text-[#2D5A3D]">
            {vendor.sustainabilityStatement}
          </p>
          {vendor.certifications?.length > 0 && (
            <div className="pt-2 border-t border-[#C8DCD0] flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-stone-700">Verified Certifications:</span>
              {vendor.certifications.map((c) => (
                <span
                  key={c}
                  className="bg-white border border-[#C8DCD0] text-[#2D5A3D] px-2.5 py-0.5 rounded-full text-xs font-medium"
                >
                  ✓ {c}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Store Description & Metadata */}
        <div className="bg-white rounded-2xl border border-stone-200 p-6 space-y-4">
          <h2 className="font-bold text-sm text-stone-900 flex items-center gap-2">
            <Store className="h-4 w-4 text-[#2D5A3D]" /> Store Overview & Narrative
          </h2>
          <p className="text-sm text-stone-700 leading-relaxed">{vendor.description}</p>
        </div>

        {/* Contact and Geographical Location */}
        <div className="bg-white rounded-2xl border border-stone-200 p-6">
          <h2 className="font-bold text-sm text-stone-900 mb-4">Seller Contact & Location Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="flex items-center gap-2 text-stone-600">
              <Mail className="h-4 w-4 text-stone-400" />
              <span>{vendor.email || vendor.user.email}</span>
            </div>
            <div className="flex items-center gap-2 text-stone-600">
              <Phone className="h-4 w-4 text-stone-400" />
              <span>{vendor.phone || "No phone provided"}</span>
            </div>
            <div className="flex items-center gap-2 text-stone-600">
              <MapPin className="h-4 w-4 text-stone-400" />
              <span>
                {vendor.address ? `${vendor.address}, ` : ""}
                {vendor.city || "Bangalore"}, {vendor.state || "Karnataka"} - India
              </span>
            </div>
            <div className="flex items-center gap-2 text-stone-600">
              <Globe className="h-4 w-4 text-stone-400" />
              <span>{vendor.website || "No external website"}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
