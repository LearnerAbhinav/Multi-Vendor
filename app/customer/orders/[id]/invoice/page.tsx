"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { formatPrice, formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/index";
import { Leaf, Printer, ArrowLeft, ShieldCheck, CheckCircle2 } from "lucide-react";

interface OrderDetail {
  id: string;
  createdAt: string;
  status: string;
  subtotal: number;
  shippingTotal: number;
  taxTotal: number;
  grandTotal: number;
  paymentMethod: string | null;
  paymentStatus: string;
  notes?: string | null;
  user: {
    id: string;
    name: string | null;
    email: string;
  };
  address: {
    fullName: string;
    phone: string;
    line1: string;
    line2?: string | null;
    city: string;
    state: string;
    pincode: string;
    country: string;
  } | null;
  items: {
    id: string;
    productName: string;
    productSlug: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    product: {
      vendor: {
        storeName: string;
        city?: string | null;
        state?: string | null;
        address?: string | null;
        email?: string | null;
        phone?: string | null;
      };
      sustainability?: {
        certifications: string[];
        materials: string[];
        adminVerified?: boolean;
      } | null;
    };
  }[];
}

export default function InvoicePage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadOrder() {
      try {
        const res = await fetch(`/api/orders/${id}`);
        if (!res.ok) {
          throw new Error("Unable to retrieve invoice for this order.");
        }
        const data = (await res.json()) as { order: OrderDetail };
        setOrder(data.order);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    }
    if (id) void loadOrder();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Spinner className="h-8 w-8 text-[#2D5A3D]" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h2 className="text-xl font-bold text-stone-900 mb-2">Invoice Not Available</h2>
        <p className="text-sm text-stone-500 mb-6">{error || "Order details could not be found."}</p>
        <Button onClick={() => router.back()} className="gap-2 bg-[#2D5A3D]">
          <ArrowLeft className="h-4 w-4" /> Go Back
        </Button>
      </div>
    );
  }

  const primaryVendor = order.items[0]?.product?.vendor;
  const invoiceNo = `INV-2026-${order.id.slice(-8).toUpperCase()}`;

  // Calculate tax breakdown (CGST 9% + SGST 9% = 18%)
  const subtotalNum = Number(order.subtotal);
  const cgst = Math.round((subtotalNum * 0.09) * 100) / 100;
  const sgst = Math.round((subtotalNum * 0.09) * 100) / 100;

  return (
    <div className="min-h-screen bg-stone-100/60 py-8 px-4 sm:px-6 print:p-0 print:bg-white text-stone-900">
      {/* Top Action Bar (hidden when printing) */}
      <div className="mx-auto max-w-4xl mb-6 flex items-center justify-between print:hidden">
        <Button
          variant="outline"
          size="sm"
          onClick={() => router.back()}
          className="gap-2 border-stone-300 text-stone-700 hover:bg-stone-100"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>

        <div className="flex items-center gap-3">
          <Button
            onClick={() => window.print()}
            className="gap-2 bg-[#B85D3B] hover:bg-[#9E4C2E] text-white shadow-xs"
          >
            <Printer className="h-4 w-4" /> Print / Save as PDF
          </Button>
        </div>
      </div>

      {/* Invoice Document Body */}
      <div className="mx-auto max-w-4xl bg-white border border-stone-200 rounded-2xl shadow-xs p-8 sm:p-12 print:border-none print:shadow-none print:p-0 print:rounded-none">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-8 border-b border-stone-200 gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#2D5A3D] text-white">
              <Leaf className="h-7 w-7" />
            </div>
            <div>
              <span className="text-2xl font-black tracking-tight text-stone-900 font-serif">
                Green<span className="text-[#2D5A3D]">Market</span>
              </span>
              <p className="text-xs text-stone-500 font-sans tracking-wide">
                Verified Sustainable Multi-Vendor Marketplace
              </p>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <div className="inline-block bg-[#EEF4F0] border border-[#C8DCD0] text-[#2D5A3D] font-bold text-xs uppercase tracking-wider px-3 py-1 rounded-md mb-1">
              Tax Invoice / Bill of Supply
            </div>
            <p className="text-xs text-stone-500">GSTIN: 29AAACG9876K1ZP</p>
            <p className="text-xs text-stone-500">Karnataka (State Code: 29)</p>
          </div>
        </div>

        {/* Invoice Meta Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-6 border-b border-stone-100 text-xs">
          <div>
            <span className="text-stone-400 font-medium block">Invoice Number:</span>
            <span className="font-mono font-bold text-stone-900 text-sm">{invoiceNo}</span>
          </div>
          <div>
            <span className="text-stone-400 font-medium block">Invoice Date:</span>
            <span className="font-semibold text-stone-900">{formatDate(order.createdAt)}</span>
          </div>
          <div>
            <span className="text-stone-400 font-medium block">Order ID:</span>
            <span className="font-mono font-semibold text-stone-900">#{order.id.slice(-8).toUpperCase()}</span>
          </div>
          <div>
            <span className="text-stone-400 font-medium block">Payment Status:</span>
            <span className="font-semibold text-[#2D5A3D] uppercase inline-flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {order.paymentStatus} ({order.paymentMethod || "COD"})
            </span>
          </div>
        </div>

        {/* Seller & Buyer Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 py-6 border-b border-stone-200 text-xs">
          {/* Seller info */}
          <div className="space-y-1">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-2">Sold By (Seller)</h3>
            <p className="font-bold text-sm text-stone-900">{primaryVendor?.storeName || "GreenMarket Verified Merchant"}</p>
            <p className="text-stone-600">{primaryVendor?.address || "Eco Fulfillment Hub, Tech Corridor"}</p>
            <p className="text-stone-600">
              {primaryVendor?.city || "Bangalore"}, {primaryVendor?.state || "Karnataka"} - India
            </p>
            {primaryVendor?.email && <p className="text-stone-500">Email: {primaryVendor.email}</p>}
            <p className="text-[11px] text-[#2D5A3D] pt-1 font-medium flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5" /> Ethical Sourcing & Plastic-Free Certified
            </p>
          </div>

          {/* Customer / Billed to info */}
          <div className="space-y-1 sm:text-right">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-2">Billed & Delivered To</h3>
            <p className="font-bold text-sm text-stone-900">{order.address?.fullName || order.user.name || "Customer"}</p>
            <p className="text-stone-600">{order.address?.line1}</p>
            {order.address?.line2 && <p className="text-stone-600">{order.address.line2}</p>}
            <p className="text-stone-600">
              {order.address?.city}, {order.address?.state} - {order.address?.pincode}
            </p>
            <p className="text-stone-500 font-mono">Ph: {order.address?.phone || "N/A"}</p>
            <p className="text-stone-500">Email: {order.user.email}</p>
          </div>
        </div>

        {/* Itemized Table */}
        <div className="py-6">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b-2 border-stone-200 text-[11px] font-bold uppercase tracking-wider text-stone-500">
                <th className="py-3 px-2">#</th>
                <th className="py-3 px-2">Product Description</th>
                <th className="py-3 px-2 text-center">HSN/SAC</th>
                <th className="py-3 px-2 text-right">Unit Price</th>
                <th className="py-3 px-2 text-center">Qty</th>
                <th className="py-3 px-2 text-right">Taxable</th>
                <th className="py-3 px-2 text-right">GST (18%)</th>
                <th className="py-3 px-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {order.items.map((item, index) => {
                const itemTotal = Number(item.totalPrice);
                const itemTax = Math.round(itemTotal * 0.18 * 100) / 100;
                return (
                  <tr key={item.id} className="py-3">
                    <td className="py-3 px-2 text-stone-400 font-mono">{index + 1}</td>
                    <td className="py-3 px-2">
                      <div className="font-semibold text-stone-900">{item.productName}</div>
                      <div className="text-[11px] text-stone-500">
                        Seller: {item.product?.vendor?.storeName || "Verified Vendor"}
                      </div>
                      {item.product?.sustainability?.certifications && (
                        <div className="text-[10px] text-[#2D5A3D] mt-0.5">
                          ✓ {item.product.sustainability.certifications.join(", ")}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-2 text-center font-mono text-stone-500">96032100</td>
                    <td className="py-3 px-2 text-right font-mono">{formatPrice(item.unitPrice)}</td>
                    <td className="py-3 px-2 text-center font-semibold">{item.quantity}</td>
                    <td className="py-3 px-2 text-right font-mono font-medium">{formatPrice(itemTotal)}</td>
                    <td className="py-3 px-2 text-right font-mono text-stone-600">{formatPrice(itemTax)}</td>
                    <td className="py-3 px-2 text-right font-mono font-bold text-stone-900">
                      {formatPrice(itemTotal + itemTax)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Calculation Summary */}
        <div className="border-t-2 border-stone-200 pt-4 flex flex-col sm:flex-row justify-between items-start gap-6">
          {/* Sustainability & Environmental impact footer */}
          <div className="max-w-sm space-y-2 text-xs text-stone-600">
            <div className="flex items-center gap-2 font-bold text-[#2D5A3D]">
              <Leaf className="h-4 w-4" /> Eco-Packaging & Carbon Neutral Guarantee
            </div>
            <p className="text-[11px] leading-relaxed text-stone-500">
              This order was dispatched in 100% plastic-free, recyclable FSC corrugated boxes sealed with water-activated starch tape.
              GreenMarket offsets the transport carbon footprint of this delivery.
            </p>
            <p className="text-[10px] font-mono text-stone-400">
              Computer-generated official tax invoice. No signature required.
            </p>
          </div>

          {/* Totals Table */}
          <div className="w-full sm:w-80 space-y-2 text-xs">
            <div className="flex justify-between text-stone-600">
              <span>Subtotal (Taxable Amount):</span>
              <span className="font-mono font-medium">{formatPrice(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>CGST (9.0%):</span>
              <span className="font-mono">{formatPrice(cgst)}</span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>SGST (9.0%):</span>
              <span className="font-mono">{formatPrice(sgst)}</span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>Eco-Delivery & Packaging:</span>
              <span className="font-mono font-medium">
                {Number(order.shippingTotal) === 0 ? "FREE" : formatPrice(order.shippingTotal)}
              </span>
            </div>

            <div className="border-t border-stone-200 pt-2 flex justify-between font-bold text-sm text-stone-900">
              <span>Grand Total:</span>
              <span className="font-mono text-base text-[#2D5A3D]">{formatPrice(order.grandTotal)}</span>
            </div>
          </div>
        </div>

        {/* Bottom Thank You Banner */}
        <div className="mt-10 pt-6 border-t border-stone-100 text-center text-xs text-stone-500">
          <p className="font-medium text-stone-700">Thank you for supporting ethical makers and sustainable products!</p>
          <p className="text-[11px] mt-1 text-stone-400">
            For returns, warranty claims, or lifecycle support, visit{" "}
            <span className="text-[#2D5A3D] font-medium">greenmarket.com/help</span> or contact{" "}
            <span className="font-mono">support@greenmarket.com</span>
          </p>
        </div>
      </div>
    </div>
  );
}
