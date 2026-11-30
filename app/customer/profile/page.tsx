"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge, Spinner, Alert } from "@/components/ui/index";
import {
  User,
  MapPin,
  Plus,
  ShoppingBag,
  ShieldCheck,
  CheckCircle,
} from "lucide-react";
import Link from "next/link";

interface Address {
  id: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string | null;
  city: string;
  state: string;
  pincode: string;
  country: string;
  isDefault: boolean;
}

export default function CustomerProfilePage() {
  const { data: session } = useSession();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // New address form state
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [line1, setLine1] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pincode, setPincode] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch("/api/user/addresses");
        if (res.ok) {
          const data = await res.json() as { addresses: Address[] };
          setAddresses(data.addresses || []);
        }
      } catch {
        setError("Failed to load saved addresses.");
      } finally {
        setLoading(false);
      }
    }
    void loadData();
  }, []);

  async function handleAddAddress(e: React.FormEvent) {
    e.preventDefault();
    if (!fullName || !phone || !line1 || !city || !state || !pincode) {
      setError("Please fill out all required address fields.");
      return;
    }

    setFormLoading(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch("/api/user/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          phone,
          line1,
          city,
          state,
          pincode,
          country: "India",
          isDefault: addresses.length === 0,
        }),
      });

      const data = await res.json() as { address: Address; error?: string };
      if (!res.ok) throw new Error(data.error || "Failed to save address");

      setAddresses([data.address, ...addresses]);
      setSuccess("Address saved successfully!");
      setShowAddModal(false);
      // Reset form
      setFullName("");
      setPhone("");
      setLine1("");
      setCity("");
      setState("");
      setPincode("");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setFormLoading(false);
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
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
      {/* Header Profile Card */}
      <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-xs mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-2xl bg-[#EEF4F0] text-[#2D5A3D] border border-[#C8DCD0] flex items-center justify-center font-bold text-2xl flex-shrink-0">
              <User className="h-8 w-8" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
                  {session?.user?.name ?? "Customer Account"}
                </h1>
                <Badge variant="eco" className="text-xs">
                  {session?.user?.role ?? "CUSTOMER"}
                </Badge>
              </div>
              <p className="text-xs sm:text-sm text-gray-500">{session?.user?.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/customer/orders">
              <Button variant="outline" size="sm" className="gap-2">
                <ShoppingBag className="h-4 w-4" /> My Orders
              </Button>
            </Link>
            {session?.user?.role === "CUSTOMER" && (
              <Link href="/vendor/apply">
                <Button size="sm" className="bg-[#B85D3B] hover:bg-[#9E4C2E] text-white gap-2">
                  <ShieldCheck className="h-4 w-4" /> Become a Seller
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>

      {error && <Alert variant="error" className="mb-6">{error}</Alert>}
      {success && <Alert variant="success" className="mb-6">{success}</Alert>}

      {/* Address Book Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <MapPin className="h-5 w-5 text-[#2D5A3D]" />
              Saved Delivery Addresses
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Manage your delivery locations for fast plastic-free checkout.
            </p>
          </div>
          <Button
            size="sm"
            onClick={() => setShowAddModal(true)}
            className="gap-1.5"
          >
            <Plus className="h-4 w-4" /> Add Address
          </Button>
        </div>

        {/* Add Address Form Accordion / Card */}
        {showAddModal && (
          <div className="bg-[#EEF4F0] rounded-2xl border border-[#C8DCD0] p-6">
            <h3 className="font-bold text-gray-900 text-sm mb-4">Add New Delivery Address</h3>
            <form onSubmit={handleAddAddress} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Full Name *"
                  placeholder="e.g. Priya Sharma"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
                <Input
                  label="Phone Number *"
                  placeholder="e.g. 9876543210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>

              <Input
                label="Address Line 1 *"
                placeholder="Flat / House No., Street, Area"
                value={line1}
                onChange={(e) => setLine1(e.target.value)}
                required
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Input
                  label="City *"
                  placeholder="e.g. Bangalore"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                />
                <Input
                  label="State *"
                  placeholder="e.g. Karnataka"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  required
                />
                <Input
                  label="6-Digit Pincode *"
                  placeholder="e.g. 560001"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  required
                />
              </div>

              <div className="flex gap-2 pt-2">
                <Button type="submit" size="sm" loading={formLoading}>
                  Save Address
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAddModal(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Addresses Grid */}
        {addresses.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center">
            <MapPin className="mx-auto h-10 w-10 text-gray-300 mb-2" />
            <h3 className="text-sm font-semibold text-gray-900">No saved addresses</h3>
            <p className="text-xs text-gray-500 mt-1 mb-4">Add your shipping destination to expedite checkout.</p>
            <Button size="sm" onClick={() => setShowAddModal(true)}>
              Add Address
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {addresses.map((addr) => (
              <div
                key={addr.id}
                className="bg-white rounded-2xl border border-gray-200/90 p-5 shadow-xs relative flex flex-col justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-gray-900 text-sm">
                      {addr.fullName}
                    </span>
                    {addr.isDefault && (
                      <Badge variant="eco" className="text-[10px] py-0 px-2 font-semibold flex items-center gap-1">
                        <CheckCircle className="h-3 w-3" /> Default
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-gray-600">{addr.line1}</p>
                  <p className="text-xs text-gray-500">
                    {addr.city}, {addr.state} - {addr.pincode}
                  </p>
                  <p className="text-xs text-gray-500 font-mono">Ph: {addr.phone}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
