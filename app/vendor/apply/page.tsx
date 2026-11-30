"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { vendorApplicationSchema } from "@/lib/validations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert } from "@/components/ui/index";
import { useRouter } from "next/navigation";
import { Leaf, ShieldCheck, LogIn } from "lucide-react";

interface FormFields {
  storeName: string;
  description: string;
  sustainabilityStatement: string;
  certifications?: string;
  website?: string;
  phone?: string;
  city?: string;
  state?: string;
}

export default function VendorApplyPage() {
  const { data: session, status } = useSession();
  const [serverError, setServerError] = useState("");
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormFields>();

  async function onSubmit(data: FormFields) {
    setServerError("");
    const certArray = data.certifications
      ? data.certifications.split(",").map((s) => s.trim()).filter(Boolean)
      : [];

    const validation = vendorApplicationSchema.safeParse({
      ...data,
      certifications: certArray,
    });

    if (!validation.success) {
      setServerError(validation.error.issues[0]?.message || "Invalid input");
      return;
    }

    try {
      const res = await fetch("/api/vendor/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validation.data),
      });

      const json = await res.json() as { error?: string };
      if (!res.ok) {
        setServerError(json.error ?? "Failed to submit application");
        return;
      }

      setSuccess(true);
      setTimeout(() => router.push("/vendor"), 2000);
    } catch {
      setServerError("Network error. Please try again.");
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <div className="text-center mb-8">
        <div className="inline-flex p-3 rounded-full bg-[#EEF4F0] text-[#2D5A3D] mb-3 border border-[#C8DCD0]">
          <Leaf className="h-8 w-8" />
        </div>
        <h1 className="text-3xl font-extrabold text-stone-900 tracking-tight">Become a GreenMarket Vendor</h1>
        <p className="text-stone-600 mt-2 text-sm">
          Join our marketplace of verified sustainable brands. Applications are reviewed for factual material and packaging disclosures.
        </p>
      </div>

      {status !== "loading" && !session ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-8 shadow-sm text-center space-y-4">
          <div className="inline-flex p-3 rounded-full bg-[#F4EFE6] text-[#B85D3B]">
            <LogIn className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-bold text-stone-900">Sign in to submit your application</h2>
          <p className="text-sm text-stone-600 max-w-md mx-auto">
            Create a GreenMarket account or sign in first so we can link your vendor storefront to your profile.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link href="/auth/login?callbackUrl=/vendor/apply">
              <Button className="bg-[#B85D3B] hover:bg-[#9E4C2E] text-white">
                Sign in to Apply
              </Button>
            </Link>
            <Link href="/auth/register">
              <Button variant="outline">Create an Account</Button>
            </Link>
          </div>
        </div>
      ) : (
      <div className="bg-white rounded-2xl border border-stone-200 p-8 shadow-sm">
        {serverError && <Alert variant="error" className="mb-6">{serverError}</Alert>}
        {success ? (
          <div className="text-center py-8">
            <ShieldCheck className="mx-auto h-12 w-12 text-[#2D5A3D] mb-3" />
            <h2 className="text-xl font-bold text-stone-900 mb-2">Application Submitted!</h2>
            <p className="text-stone-600 text-sm mb-4">
              Our review team will evaluate your application and sustainability disclosures within 1-2 business days.
            </p>
            <p className="text-xs text-stone-400">Redirecting to your dashboard…</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <Input
              label="Store / Brand Name *"
              placeholder="e.g. Earthy Organics"
              error={errors.storeName?.message}
              {...register("storeName", { required: "Store name is required" })}
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Brand Description * (min 50 characters)
              </label>
              <textarea
                className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 min-h-[100px]"
                placeholder="Tell us about your brand history, products, and mission..."
                {...register("description", { required: "Description is required" })}
              />
              {errors.description && (
                <p className="text-xs text-red-600 mt-1">{errors.description.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Sustainability Statement * (min 50 characters)
              </label>
              <textarea
                className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 min-h-[100px]"
                placeholder="Detail your materials sourcing, packaging methods, waste management, and ethical standards..."
                {...register("sustainabilityStatement", { required: "Sustainability statement is required" })}
              />
              {errors.sustainabilityStatement && (
                <p className="text-xs text-red-600 mt-1">{errors.sustainabilityStatement.message}</p>
              )}
            </div>

            <Input
              label="Third-Party Certifications (comma-separated)"
              placeholder="e.g. GOTS, Fair Trade, FSC, USDA Organic"
              {...register("certifications")}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Store Website (Optional)"
                placeholder="https://..."
                {...register("website")}
              />
              <Input
                label="Business Phone"
                placeholder="+91 98765 43210"
                {...register("phone")}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="City"
                placeholder="e.g. Bangalore"
                {...register("city")}
              />
              <Input
                label="State"
                placeholder="e.g. Karnataka"
                {...register("state")}
              />
            </div>

            <div className="p-4 bg-[#EEF4F0] rounded-xl text-xs text-[#2D5A3D] border border-[#C8DCD0]">
              <span className="font-semibold block mb-1">Verification Transparency:</span>
              GreenMarket maintains strict non-greenwashing criteria. Only submit details that can be validated with documentation upon admin review.
            </div>

            <Button type="submit" loading={isSubmitting} className="w-full bg-[#B85D3B] hover:bg-[#9E4C2E] text-white" size="lg">
              Submit Vendor Application
            </Button>
          </form>
        )}
      </div>
      )}
    </div>
  );
}
