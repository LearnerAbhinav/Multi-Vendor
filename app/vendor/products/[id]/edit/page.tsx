"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, Spinner } from "@/components/ui/index";
import { Sparkles, ArrowLeft, CheckCircle } from "lucide-react";
import Link from "next/link";

interface ProductData {
  id: string;
  name: string;
  shortDescription?: string | null;
  description: string;
  price: number;
  compareAtPrice?: number | null;
  sku?: string | null;
  status: "DRAFT" | "PENDING_REVIEW" | "ACTIVE" | "INACTIVE";
  category: { id: string; name: string };
  sustainability?: {
    materials: string[];
    packaging?: string | null;
    origin?: string | null;
    certifications: string[];
    lifespan?: string | null;
    endOfLife?: string | null;
    vendorClaims: string[];
  } | null;
  inventory?: {
    quantity: number;
    lowStockAlert: number;
    trackInventory: boolean;
    allowBackorder: boolean;
  } | null;
}

export default function VendorEditProductPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Form states
  const [name, setName] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [compareAtPrice, setCompareAtPrice] = useState("");
  const [sku, setSku] = useState("");
  const [status, setStatus] = useState<"DRAFT" | "PENDING_REVIEW" | "ACTIVE" | "INACTIVE">("ACTIVE");
  const [quantity, setQuantity] = useState("0");
  const [materials, setMaterials] = useState("");
  const [packaging, setPackaging] = useState("");
  const [origin, setOrigin] = useState("");
  const [certifications, setCertifications] = useState("");
  const [lifespan, setLifespan] = useState("");
  const [endOfLife, setEndOfLife] = useState("");

  useEffect(() => {
    async function loadProduct() {
      try {
        const res = await fetch(`/api/vendor/products/${id}`);
        if (!res.ok) throw new Error("Product not found");
        const data = await res.json() as ProductData;

        setName(data.name);
        setShortDescription(data.shortDescription || "");
        setDescription(data.description);
        setPrice(String(data.price));
        setCompareAtPrice(data.compareAtPrice ? String(data.compareAtPrice) : "");
        setSku(data.sku || "");
        setStatus(data.status);
        setQuantity(String(data.inventory?.quantity ?? 0));
        setMaterials(data.sustainability?.materials?.join(", ") || "");
        setPackaging(data.sustainability?.packaging || "");
        setOrigin(data.sustainability?.origin || "");
        setCertifications(data.sustainability?.certifications?.join(", ") || "");
        setLifespan(data.sustainability?.lifespan || "");
        setEndOfLife(data.sustainability?.endOfLife || "");
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    }
    if (id) void loadProduct();
  }, [id]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const payload = {
        name,
        shortDescription: shortDescription || null,
        description,
        price: parseFloat(price),
        compareAtPrice: compareAtPrice ? parseFloat(compareAtPrice) : null,
        sku: sku || null,
        status,
        quantity: parseInt(quantity || "0", 10),
        materials: materials ? materials.split(",").map((s) => s.trim()).filter(Boolean) : [],
        packaging: packaging || null,
        origin: origin || null,
        certifications: certifications ? certifications.split(",").map((s) => s.trim()).filter(Boolean) : [],
        lifespan: lifespan || null,
        endOfLife: endOfLife || null,
      };

      const res = await fetch(`/api/vendor/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json() as { error?: string };
        throw new Error(data.error || "Failed to update product");
      }

      setSuccess(true);
      setTimeout(() => router.push("/vendor/products"), 1500);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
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
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/vendor/products">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Edit Product Listing</h1>
          <p className="text-xs text-gray-500">Update pricing, inventory, and lifecycle credentials</p>
        </div>
      </div>

      {error && <Alert variant="error" className="mb-6">{error}</Alert>}
      {success && (
        <Alert variant="success" className="mb-6 flex items-center gap-2">
          <CheckCircle className="h-4 w-4" /> Product updated successfully! Redirecting…
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Core Info */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
          <h2 className="font-bold text-sm text-gray-900">General Information</h2>

          <Input
            label="Product Title *"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <Input
            label="Short Summary (Max 160 characters)"
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Price (₹) *"
              type="number"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />
            <Input
              label="Compare-at Price (₹)"
              type="number"
              step="0.01"
              value={compareAtPrice}
              onChange={(e) => setCompareAtPrice(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Inventory Stock Quantity *"
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Listing Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as typeof status)}
                className="w-full h-10 rounded-lg border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D5A3D] bg-white"
              >
                <option value="ACTIVE">Active (Live in Marketplace)</option>
                <option value="DRAFT">Draft (Hidden)</option>
                <option value="PENDING_REVIEW">Pending Review</option>
                <option value="INACTIVE">Inactive / Archived</option>
              </select>
            </div>
          </div>
        </div>

        {/* Sustainability Specifications */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
          <h2 className="font-bold text-sm text-gray-900">Sustainability Attributes</h2>

          <Input
            label="Materials Used (comma-separated)"
            placeholder="e.g. Bamboo, organic cotton"
            value={materials}
            onChange={(e) => setMaterials(e.target.value)}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Packaging Specification"
              placeholder="e.g. 100% recycled cardboard"
              value={packaging}
              onChange={(e) => setPackaging(e.target.value)}
            />
            <Input
              label="Manufacturing Origin"
              placeholder="e.g. Made in Bangalore, India"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
            />
          </div>

          <Input
            label="Verified Certifications (comma-separated)"
            placeholder="e.g. FSC, GOTS, BIS"
            value={certifications}
            onChange={(e) => setCertifications(e.target.value)}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Expected Product Lifespan"
              placeholder="e.g. 5+ years"
              value={lifespan}
              onChange={(e) => setLifespan(e.target.value)}
            />
            <Input
              label="End of Life / Disposal"
              placeholder="e.g. 100% compostable"
              value={endOfLife}
              onChange={(e) => setEndOfLife(e.target.value)}
            />
          </div>
        </div>

        {/* Detailed Copy */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
          <h2 className="font-bold text-sm text-gray-900">Full Description</h2>
          <textarea
            rows={6}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D5A3D]"
            required
          />
        </div>

        <div className="flex gap-3">
          <Button type="submit" loading={submitting} className="flex-1">
            Save Changes
          </Button>
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
