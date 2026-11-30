"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert, Spinner } from "@/components/ui/index";
import { ArrowLeft, Store, ShieldCheck, CheckCircle2 } from "lucide-react";

interface VendorProfileData {
  id: string;
  storeName: string;
  description: string;
  sustainabilityStatement: string;
  website?: string | null;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  certifications: string[];
}

export default function VendorSettingsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Form states
  const [storeName, setStoreName] = useState("");
  const [description, setDescription] = useState("");
  const [sustainabilityStatement, setSustainabilityStatement] = useState("");
  const [website, setWebsite] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [certifications, setCertifications] = useState("");

  useEffect(() => {
    async function loadProfile() {
      try {
        const res = await fetch("/api/vendor/profile");
        if (!res.ok) throw new Error("Failed to load vendor store profile");
        const data = (await res.json()) as VendorProfileData;

        setStoreName(data.storeName || "");
        setDescription(data.description || "");
        setSustainabilityStatement(data.sustainabilityStatement || "");
        setWebsite(data.website || "");
        setEmail(data.email || "");
        setPhone(data.phone || "");
        setAddress(data.address || "");
        setCity(data.city || "");
        setState(data.state || "");
        setCertifications(data.certifications?.join(", ") || "");
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    }
    void loadProfile();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess(false);

    try {
      const payload = {
        storeName,
        description,
        sustainabilityStatement,
        website: website || undefined,
        email: email || undefined,
        phone: phone || undefined,
        address: address || undefined,
        city: city || undefined,
        state: state || undefined,
        certifications: certifications
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      };

      const res = await fetch("/api/vendor/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        throw new Error(data.error || "Failed to update profile");
      }

      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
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
        <Link href="/vendor">
          <Button variant="ghost" size="icon" aria-label="Back">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Store Settings & Credentials</h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Manage your storefront information, sustainability pledge, and contact coordinates.
          </p>
        </div>
      </div>

      {error && <Alert variant="error" className="mb-6">{error}</Alert>}
      {success && (
        <Alert variant="success" className="mb-6 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" /> Store profile updated successfully!
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Store Info */}
        <div className="bg-white rounded-2xl border border-stone-200 p-6 space-y-4">
          <h2 className="font-bold text-sm text-stone-900 flex items-center gap-2">
            <Store className="h-4 w-4 text-[#2D5A3D]" /> Store Identity
          </h2>

          <Input
            label="Storefront Name *"
            value={storeName}
            onChange={(e) => setStoreName(e.target.value)}
            required
          />

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">Store Description *</label>
            <textarea
              rows={3}
              className="w-full rounded-lg border border-stone-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D5A3D]"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Contact Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Input
              label="Contact Phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <Input
            label="Website URL"
            placeholder="https://yourstore.com"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>

        {/* Sustainability Statement */}
        <div className="bg-white rounded-2xl border border-stone-200 p-6 space-y-4">
          <h2 className="font-bold text-sm text-stone-900 flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#2D5A3D]" /> Sustainability Declaration
          </h2>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">
              Mission & Sustainability Statement *
            </label>
            <textarea
              rows={4}
              className="w-full rounded-lg border border-stone-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D5A3D]"
              value={sustainabilityStatement}
              onChange={(e) => setSustainabilityStatement(e.target.value)}
              required
            />
          </div>

          <Input
            label="Certifications Held (comma-separated)"
            placeholder="e.g. FSC Certified, GOTS Organic, Fair Trade, BIS"
            value={certifications}
            onChange={(e) => setCertifications(e.target.value)}
          />
        </div>

        {/* Location & Address */}
        <div className="bg-white rounded-2xl border border-stone-200 p-6 space-y-4">
          <h2 className="font-bold text-sm text-stone-900">Dispatch Location</h2>

          <Input
            label="Operating Address / Fulfillment Center"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="City"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
            <Input
              label="State / Province"
              value={state}
              onChange={(e) => setState(e.target.value)}
            />
          </div>
        </div>

        <div className="flex gap-3">
          <Button
            type="submit"
            loading={submitting}
            className="flex-1 bg-[#B85D3B] hover:bg-[#9E4C2E] text-white"
          >
            Save Store Settings
          </Button>
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
