"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ShoppingCart, Minus, Plus } from "lucide-react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

interface AddToCartButtonProps {
  productId: string;
  inStock: boolean;
}

export default function AddToCartButton({ productId, inStock }: AddToCartButtonProps) {
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const { data: session } = useSession();
  const router = useRouter();

  async function addToCart() {
    if (!session) {
      router.push("/auth/login");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity }),
      });

      const data = await res.json() as { error?: string };
      if (!res.ok) {
        setMessage(data.error ?? "Failed to add to cart");
      } else {
        setMessage("✓ Added to cart!");
        setTimeout(() => setMessage(""), 3000);
      }
    } catch {
      setMessage("Failed to add to cart");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      {/* Quantity */}
      <div className="flex items-center gap-3">
        <span className="text-sm font-medium text-stone-700">Quantity</span>
        <div className="flex items-center border border-stone-300 rounded-lg bg-white">
          <button
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="px-3 py-2 text-stone-700 hover:bg-stone-100 rounded-l-lg disabled:opacity-50"
            disabled={quantity <= 1}
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="px-4 py-2 text-sm font-semibold text-stone-900 min-w-[3rem] text-center">
            {quantity}
          </span>
          <button
            onClick={() => setQuantity((q) => q + 1)}
            className="px-3 py-2 text-stone-700 hover:bg-stone-100 rounded-r-lg"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <Button
        onClick={addToCart}
        loading={loading}
        disabled={!inStock}
        size="lg"
        className="w-full gap-2 bg-[#B85D3B] hover:bg-[#9E4C2E] text-white font-semibold"
      >
        <ShoppingCart className="h-5 w-5" />
        {inStock ? "Add to Cart" : "Out of Stock"}
      </Button>

      {message && (
        <p className={`text-sm text-center font-medium ${message.startsWith("✓") ? "text-[#2D5A3D]" : "text-red-600"}`}>
          {message}
        </p>
      )}
    </div>
  );
}
