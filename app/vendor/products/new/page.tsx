"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { productSchema } from "@/lib/validations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert } from "@/components/ui/index";
import { Sparkles, Info, CheckCircle, AlertTriangle } from "lucide-react";
import { useRouter } from "next/navigation";

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface AIDescription {
  description: string;
  flags: string[];
  disclaimer: string;
}

interface FormFields {
  name: string;
  categoryId: string;
  shortDescription?: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  sku?: string;
  tags?: string;
  status: "DRAFT" | "PENDING_REVIEW" | "ACTIVE";
  materials?: string;
  packaging?: string;
  origin?: string;
  certifications?: string;
  lifespan?: string;
  endOfLife?: string;
  vendorClaims?: string;
  quantity: number;
  lowStockAlert: number;
  trackInventory: boolean;
  allowBackorder: boolean;
}

export default function NewProductPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [aiResult, setAiResult] = useState<AIDescription | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiApproved, setAiApproved] = useState(false);
  const [serverError, setServerError] = useState("");
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormFields>({
    defaultValues: {
      status: "DRAFT",
      quantity: 0,
      trackInventory: true,
      allowBackorder: false,
      lowStockAlert: 5,
    },
  });

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then((d: { categories: Category[] }) => setCategories(d.categories ?? []))
      .catch(() => {});
  }, []);

  const name = watch("name");
  const description = watch("description");

  async function generateAIDescription() {
    setAiLoading(true);
    setAiResult(null);
    setAiApproved(false);
    try {
      const materials = watch("materials")?.split(",").map((s) => s.trim()).filter(Boolean) || [];
      const certifications = watch("certifications")?.split(",").map((s) => s.trim()).filter(Boolean) || [];

      const res = await fetch("/api/ai/describe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productName: name,
          category: categories.find((c) => c.id === watch("categoryId"))?.name ?? "General",
          materials,
          packaging: watch("packaging") || "",
          origin: watch("origin") || "",
          certifications,
          keyFeatures: watch("shortDescription") ?? name,
          targetUse: "",
        }),
      });
      const data = await res.json() as AIDescription & { error?: string };
      if (!res.ok) throw new Error(data.error);
      setAiResult(data);
    } catch (err) {
      setAiResult({ description: "", flags: [(err as Error).message], disclaimer: "" });
    } finally {
      setAiLoading(false);
    }
  }

  function acceptAIDraft() {
    if (aiResult) {
      setValue("description", aiResult.description);
      setAiApproved(true);
    }
  }

  async function onSubmit(data: FormFields) {
    setServerError("");
    if (aiResult && description === aiResult.description && !aiApproved) {
      setServerError("Please review and confirm the AI-generated description before saving.");
      return;
    }

    const payload = {
      ...data,
      price: Number(data.price),
      compareAtPrice: data.compareAtPrice ? Number(data.compareAtPrice) : 0,
      quantity: Number(data.quantity || 0),
      lowStockAlert: Number(data.lowStockAlert || 5),
      materials: data.materials ? data.materials.split(",").map((s) => s.trim()).filter(Boolean) : [],
      certifications: data.certifications ? data.certifications.split(",").map((s) => s.trim()).filter(Boolean) : [],
      tags: data.tags ? data.tags.split(",").map((s) => s.trim()).filter(Boolean) : [],
      vendorClaims: data.vendorClaims ? data.vendorClaims.split(",").map((s) => s.trim()).filter(Boolean) : [],
    };

    const validation = productSchema.safeParse(payload);
    if (!validation.success) {
      setServerError(validation.error.issues[0]?.message || "Invalid input");
      return;
    }

    const res = await fetch("/api/vendor/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(validation.data),
    });

    const json = await res.json() as { error?: string; id?: string };
    if (!res.ok) {
      setServerError(json.error ?? "Failed to create product");
      return;
    }

    setSuccess(true);
    setTimeout(() => router.push("/vendor/products"), 1500);
  }

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Add New Product</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {serverError && <Alert variant="error">{serverError}</Alert>}
        {success && <Alert variant="success">Product created! Redirecting…</Alert>}

        {/* Basic Info */}
        <section className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
          <h2 className="font-semibold text-gray-900">Basic Information</h2>

          <Input label="Product Name *" placeholder="e.g. Bamboo Toothbrush Set" error={errors.name?.message} {...register("name", { required: "Name is required" })} />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Category *</label>
            <select
              className="w-full h-10 rounded-lg border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D5A3D]"
              {...register("categoryId", { required: "Category is required" })}
            >
              <option value="">Select a category</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            {errors.categoryId && <p className="mt-1 text-xs text-red-600">{errors.categoryId.message}</p>}
          </div>

          <Input label="Short Description (max 160 chars)" placeholder="A brief summary" {...register("shortDescription")} />

          <div className="grid grid-cols-2 gap-4">
            <Input label="Price (₹) *" type="number" step="0.01" placeholder="0.00" error={errors.price?.message} {...register("price", { required: "Price is required" })} />
            <Input label="Compare-At Price (₹)" type="number" step="0.01" placeholder="Original price" {...register("compareAtPrice")} />
          </div>

          <Input label="SKU" placeholder="Optional unique identifier" {...register("sku")} />
          <Input label="Tags (comma-separated)" placeholder="bamboo, eco, reusable" {...register("tags")} />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Status</label>
            <select className="w-full h-10 rounded-lg border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D5A3D]" {...register("status")}>
              <option value="DRAFT">Draft — not visible to customers</option>
              <option value="PENDING_REVIEW">Submit for Review</option>
              <option value="ACTIVE">Active — visible immediately</option>
            </select>
          </div>
        </section>

        {/* Sustainability */}
        <section className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
          <h2 className="font-semibold text-gray-900">Sustainability Details</h2>
          <p className="text-xs text-gray-500">Only enter details you can verify. These will be shown to customers.</p>

          <Input label="Materials (comma-separated)" placeholder="bamboo, organic cotton, recycled PET" {...register("materials")} />
          <Input label="Packaging" placeholder="e.g. 100% recycled cardboard, no plastic" {...register("packaging")} />
          <Input label="Origin / Made In" placeholder="e.g. Made in India" {...register("origin")} />
          <Input label="Certifications (comma-separated)" placeholder="GOTS, Fair Trade, BIS, FSSAI" {...register("certifications")} />
          <Input label="Expected Lifespan" placeholder="e.g. 5+ years with normal use" {...register("lifespan")} />
          <Input label="End of Life / Disposal" placeholder="e.g. Fully compostable in 6 months" {...register("endOfLife")} />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Your Sustainability Claims</label>
            <textarea
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D5A3D] min-h-[80px]"
              placeholder="Any additional sustainability claims you'd like to highlight (will be marked as vendor-provided)"
              {...register("vendorClaims")}
            />
          </div>
        </section>

        {/* Description + AI */}
        <section className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Product Description *</h2>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={generateAIDescription}
              loading={aiLoading}
              disabled={!name}
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              AI Draft
            </Button>
          </div>

          {/* AI result */}
          {aiResult && aiResult.description && (
            <div className="rounded-xl border-2 border-amber-200 bg-amber-50 p-4 space-y-3">
              <div className="flex items-start gap-2">
                <Sparkles className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-xs font-semibold text-amber-800 mb-1">🤖 AI-Generated Draft — Review before using</p>
                  <p className="text-xs text-amber-700 mb-2">{aiResult.disclaimer}</p>
                  <pre className="text-sm text-gray-800 whitespace-pre-wrap font-sans">
                    {aiResult.description}
                  </pre>
                </div>
              </div>

              {aiResult.flags.length > 0 && (
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-amber-800 flex items-center gap-1">
                    <AlertTriangle className="h-3.5 w-3.5" /> Flagged for your review:
                  </p>
                  {aiResult.flags.map((flag, i) => (
                    <p key={i} className="text-xs text-amber-700 ml-4">• {flag}</p>
                  ))}
                </div>
              )}

              {!aiApproved ? (
                <div className="flex gap-2">
                  <Button type="button" size="sm" onClick={acceptAIDraft} className="gap-1">
                    <CheckCircle className="h-3.5 w-3.5" /> Use This Draft
                  </Button>
                  <Button type="button" size="sm" variant="outline" onClick={() => setAiResult(null)}>
                    Discard
                  </Button>
                </div>
              ) : (
                <p className="text-xs text-[#2D5A3D] flex items-center gap-1 font-medium">
                  <CheckCircle className="h-3.5 w-3.5" /> Draft applied to description — please edit as needed.
                </p>
              )}
            </div>
          )}

          <div>
            <textarea
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D5A3D] min-h-[160px]"
              placeholder="Write a detailed product description…"
              {...register("description", { required: "Description is required" })}
            />
            {errors.description && <p className="mt-1 text-xs text-red-600">{errors.description.message}</p>}
          </div>

          <div className="flex items-start gap-2 text-xs text-gray-500">
            <Info className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
            AI assistance is based only on the facts you entered above. Never publish AI-generated environmental claims unless you can verify them.
          </div>
        </section>

        {/* Inventory */}
        <section className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
          <h2 className="font-semibold text-gray-900">Inventory</h2>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Stock Quantity" type="number" min="0" {...register("quantity")} />
            <Input label="Low Stock Alert At" type="number" min="0" {...register("lowStockAlert")} />
          </div>
          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="rounded accent-[#2D5A3D]" {...register("trackInventory")} />
              <span className="text-sm text-gray-700">Track inventory</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="rounded accent-[#2D5A3D]" {...register("allowBackorder")} />
              <span className="text-sm text-gray-700">Allow backorders</span>
            </label>
          </div>
        </section>

        <div className="flex gap-3 pb-8">
          <Button type="submit" loading={isSubmitting} className="flex-1">Save Product</Button>
          <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
        </div>
      </form>
    </div>
  );
}
