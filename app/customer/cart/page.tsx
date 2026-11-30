"use client";

import { useState, useEffect, useCallback } from "react";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/index";
import Image from "next/image";
import Link from "next/link";
import { Trash2, Minus, Plus, ShoppingCart, ArrowRight, Leaf } from "lucide-react";

type CartItem = {
  id: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    inventory?: { quantity: number; reservedQuantity: number } | null;
    images: { url: string; alt?: string | null }[];
    vendor: { storeName: string; slug: string };
  };
};

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);

  const fetchCart = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/cart");
    const data = await res.json() as { items: CartItem[] };
    setItems(data.items ?? []);
    setLoading(false);
  }, []);

  useEffect(() => { void fetchCart(); }, [fetchCart]);

  async function removeItem(productId: string) {
    setUpdating(productId);
    await fetch(`/api/cart?productId=${productId}`, { method: "DELETE" });
    await fetchCart();
    setUpdating(null);
  }

  async function updateQuantity(productId: string, quantity: number) {
    if (quantity < 1) { await removeItem(productId); return; }
    setUpdating(productId);
    // Remove old then add new
    await fetch(`/api/cart?productId=${productId}`, { method: "DELETE" });
    await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, quantity }),
    });
    await fetchCart();
    setUpdating(null);
  }

  const subtotal = items.reduce((s, item) => s + item.quantity * Number(item.product.price), 0);
  const shipping = subtotal >= 500 ? 0 : 49;
  const tax = Math.round(subtotal * 0.18 * 100) / 100;
  const total = subtotal + shipping + tax;

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Spinner className="h-8 w-8" />
    </div>
  );

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-stone-900 mb-8">Shopping Cart</h1>

      {items.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-stone-200 p-8">
          <ShoppingCart className="mx-auto h-16 w-16 text-stone-300 mb-4" />
          <h2 className="text-xl font-semibold text-stone-800 mb-2">Your cart is empty</h2>
          <p className="text-stone-600 mb-6">Add some sustainable products to get started!</p>
          <Link href="/products">
            <Button className="gap-2 bg-[#B85D3B] hover:bg-[#9E4C2E] text-white">
              <Leaf className="h-4 w-4" /> Browse Products
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <div key={item.id} className="flex gap-4 bg-white rounded-xl border border-stone-200 p-4">
                <Link href={`/products/${item.product.slug}`} className="relative h-20 w-20 flex-shrink-0 rounded-lg overflow-hidden bg-[#F4EFE6]">
                  {item.product.images[0] ? (
                    <Image src={item.product.images[0].url} alt={item.product.images[0].alt ?? item.product.name} fill className="object-cover" />
                  ) : (
                    <Leaf className="h-10 w-10 text-stone-300 absolute inset-0 m-auto" />
                  )}
                </Link>

                <div className="flex flex-1 flex-col min-w-0 gap-1">
                  <Link href={`/products/${item.product.slug}`} className="text-sm font-medium text-stone-900 hover:text-[#B85D3B] line-clamp-2">
                    {item.product.name}
                  </Link>
                  <span className="text-xs font-medium text-[#2D5A3D]">{item.product.vendor.storeName}</span>
                  <span className="text-sm font-bold text-stone-900">{formatPrice(item.product.price)}</span>
                </div>

                <div className="flex flex-col items-end gap-3">
                  <button
                    onClick={() => removeItem(item.product.id)}
                    disabled={updating === item.product.id}
                    className="text-stone-400 hover:text-red-600 transition-colors"
                    aria-label="Remove item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>

                  <div className="flex items-center border border-stone-300 rounded-lg">
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                      disabled={updating === item.product.id}
                      className="px-2 py-1 text-stone-600 hover:bg-stone-100"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="px-3 py-1 text-sm font-medium text-stone-900 min-w-[2rem] text-center">
                      {updating === item.product.id ? "…" : item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                      disabled={updating === item.product.id}
                      className="px-2 py-1 text-stone-600 hover:bg-stone-100"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  <span className="text-sm font-bold text-stone-900">
                    {formatPrice(item.quantity * Number(item.product.price))}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div>
            <div className="bg-white rounded-xl border border-stone-200 p-6 sticky top-20">
              <h2 className="font-bold text-stone-900 mb-4">Order Summary</h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-stone-600">Subtotal ({items.length} items)</span>
                  <span className="font-medium text-stone-900">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-600">Shipping</span>
                  <span className={shipping === 0 ? "text-[#2D5A3D] font-medium" : "font-medium text-stone-900"}>
                    {shipping === 0 ? "FREE" : formatPrice(shipping)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-600">Tax (18% GST)</span>
                  <span className="font-medium text-stone-900">{formatPrice(tax)}</span>
                </div>
                <div className="border-t border-stone-200 pt-3 flex justify-between font-bold text-base text-stone-900">
                  <span>Total</span>
                  <span>{formatPrice(total)}</span>
                </div>
              </div>

              {shipping > 0 && (
                <p className="mt-3 text-xs text-[#2D5A3D] bg-[#EEF4F0] rounded-lg px-3 py-2">
                  Add {formatPrice(500 - subtotal)} more for free shipping!
                </p>
              )}

              <Link href="/customer/checkout" className="block mt-6">
                <Button className="w-full gap-2 bg-[#B85D3B] hover:bg-[#9E4C2E] text-white" size="lg">
                  Proceed to Checkout <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>

              <Link href="/products" className="block mt-3">
                <Button variant="outline" className="w-full" size="sm">
                  Continue Shopping
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
