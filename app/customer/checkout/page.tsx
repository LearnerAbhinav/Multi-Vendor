"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, Spinner } from "@/components/ui/index";
import { formatPrice } from "@/lib/utils";
import { ShieldCheck, Truck, CreditCard } from "lucide-react";

type Address = {
  id: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
};

type CartItem = {
  id: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    price: number;
  };
};

export default function CheckoutPage() {
  const [cart, setCart] = useState<{ items: CartItem[] } | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "online">("cod");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  // Address form fields
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [line1, setLine1] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pincode, setPincode] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        const [cartRes, userRes] = await Promise.all([
          fetch("/api/cart"),
          fetch("/api/user/addresses"),
        ]);
        const cartData = await cartRes.json() as { items: CartItem[] };
        setCart(cartData);

        if (userRes.ok) {
          const addrData = await userRes.json() as { addresses: Address[] };
          setAddresses(addrData.addresses || []);
          if (addrData.addresses?.length > 0) {
            setSelectedAddressId(addrData.addresses[0].id);
          } else {
            setShowNewAddress(true);
          }
        } else {
          setShowNewAddress(true);
        }
      } catch {
        setError("Failed to load checkout details");
      } finally {
        setLoading(false);
      }
    }
    void loadData();
  }, []);

  async function handleAddAddress(e: React.FormEvent) {
    e.preventDefault();
    if (!fullName || !phone || !line1 || !city || !state || !pincode) {
      setError("Please fill out all address fields");
      return;
    }
    setError("");

    try {
      const res = await fetch("/api/user/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, phone, line1, city, state, pincode, isDefault: true }),
      });
      const data = await res.json() as { address: Address; error?: string };
      if (!res.ok) throw new Error(data.error || "Failed to save address");
      setAddresses([data.address, ...addresses]);
      setSelectedAddressId(data.address.id);
      setShowNewAddress(false);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function handlePlaceOrder() {
    if (!selectedAddressId) {
      setError("Please select or add a delivery address");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          addressId: selectedAddressId,
          paymentMethod,
        }),
      });

      const data = await res.json() as { id?: string; error?: string };
      if (!res.ok) throw new Error(data.error || "Order placement failed");

      router.push("/customer/orders?success=1");
    } catch (err) {
      setError((err as Error).message);
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  const items = cart?.items || [];
  const subtotal = items.reduce((s, i) => s + i.quantity * Number(i.product.price), 0);
  const shipping = subtotal >= 500 ? 0 : 49;
  const tax = Math.round(subtotal * 0.18 * 100) / 100;
  const total = subtotal + shipping + tax;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-bold text-stone-900 mb-8">Checkout & Payment</h1>

      {error && <Alert variant="error" className="mb-6">{error}</Alert>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Shipping Address */}
          <div className="bg-white rounded-xl border border-stone-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-stone-900 flex items-center gap-2">
                <Truck className="h-5 w-5 text-[#2D5A3D]" />
                Delivery Address
              </h2>
              {addresses.length > 0 && !showNewAddress && (
                <Button variant="outline" size="sm" onClick={() => setShowNewAddress(true)}>
                  + New Address
                </Button>
              )}
            </div>

            {showNewAddress ? (
              <form onSubmit={handleAddAddress} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input label="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
                  <Input label="Contact Phone" value={phone} onChange={(e) => setPhone(e.target.value)} required />
                </div>
                <Input label="Address Line 1" value={line1} onChange={(e) => setLine1(e.target.value)} required />
                <div className="grid grid-cols-3 gap-3">
                  <Input label="City" value={city} onChange={(e) => setCity(e.target.value)} required />
                  <Input label="State" value={state} onChange={(e) => setState(e.target.value)} required />
                  <Input label="Pincode" value={pincode} onChange={(e) => setPincode(e.target.value)} required />
                </div>
                <div className="flex gap-2">
                  <Button type="submit" size="sm">Save Address</Button>
                  {addresses.length > 0 && (
                    <Button type="button" variant="outline" size="sm" onClick={() => setShowNewAddress(false)}>
                      Cancel
                    </Button>
                  )}
                </div>
              </form>
            ) : (
              <div className="space-y-3">
                {addresses.map((addr) => (
                  <label
                    key={addr.id}
                    className={`block p-4 rounded-xl border-2 cursor-pointer transition-colors ${
                      selectedAddressId === addr.id ? "border-[#2D5A3D] bg-[#EEF4F0]/50" : "border-stone-200"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="address"
                        checked={selectedAddressId === addr.id}
                        onChange={() => setSelectedAddressId(addr.id)}
                        className="mt-1 accent-[#2D5A3D]"
                      />
                      <div className="text-sm">
                        <div className="font-semibold text-gray-900">{addr.fullName} • {addr.phone}</div>
                        <div className="text-gray-600">{addr.line1}</div>
                        <div className="text-gray-500">{addr.city}, {addr.state} - {addr.pincode}</div>
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Payment Method */}
          <div className="bg-white rounded-xl border border-stone-200 p-6">
            <h2 className="text-lg font-semibold text-stone-900 flex items-center gap-2 mb-4">
              <CreditCard className="h-5 w-5 text-[#2D5A3D]" />
              Payment Method
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label
                className={`p-4 rounded-xl border-2 cursor-pointer flex items-center gap-3 ${
                  paymentMethod === "cod" ? "border-[#2D5A3D] bg-[#EEF4F0]" : "border-stone-200"
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === "cod"}
                  onChange={() => setPaymentMethod("cod")}
                  className="accent-[#2D5A3D]"
                />
                <div>
                  <div className="font-semibold text-sm text-stone-900">Cash on Delivery (COD)</div>
                  <div className="text-xs text-stone-500">Pay when your sustainable goods arrive</div>
                </div>
              </label>

              <label
                className={`p-4 rounded-xl border-2 cursor-pointer flex items-center gap-3 ${
                  paymentMethod === "online" ? "border-[#2D5A3D] bg-[#EEF4F0]" : "border-stone-200"
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === "online"}
                  onChange={() => setPaymentMethod("online")}
                  className="accent-[#2D5A3D]"
                />
                <div>
                  <div className="font-semibold text-sm text-stone-900">UPI / Card / NetBanking</div>
                  <div className="text-xs text-stone-500">Instant demo checkout</div>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Order Summary sidebar */}
        <div>
          <div className="bg-white rounded-xl border border-stone-200 p-6 sticky top-20">
            <h3 className="font-bold text-stone-900 mb-4">Review Order</h3>
            <div className="space-y-3 text-sm pb-4 border-b border-stone-100">
              <div className="flex justify-between">
                <span className="text-stone-500">Subtotal ({items.length} items)</span>
                <span className="font-medium text-stone-900">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Eco-Friendly Delivery</span>
                <span className="font-medium text-stone-900">{shipping === 0 ? "FREE" : formatPrice(shipping)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">GST (18%)</span>
                <span className="font-medium text-stone-900">{formatPrice(tax)}</span>
              </div>
            </div>

            <div className="flex justify-between font-bold text-base py-4 border-b border-stone-100">
              <span>Total Payable</span>
              <span className="text-stone-900">{formatPrice(total)}</span>
            </div>

            <Button
              onClick={handlePlaceOrder}
              loading={submitting}
              disabled={items.length === 0}
              className="w-full mt-6 bg-[#B85D3B] hover:bg-[#9E4C2E] text-white"
              size="lg"
            >
              Place Order
            </Button>

            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-stone-500">
              <ShieldCheck className="h-4 w-4 text-[#2D5A3D]" />
              100% Ethical & Secure Checkout
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
