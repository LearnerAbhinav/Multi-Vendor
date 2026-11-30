"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useState, useEffect } from "react";
import { ShoppingCart, Leaf, Menu, X, User, ChevronDown, ShieldCheck, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/products", label: "Catalog" },
  { href: "/vendors", label: "Verified Vendors" },
  { href: "/products?featured=true", label: "Featured" },
];

export default function Navbar() {
  const { data: session } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState<number | null>(null);

  const role = session?.user?.role;
  const dashboardHref = role === "ADMIN" ? "/admin" : role === "VENDOR" ? "/vendor" : "/customer/profile";

  useEffect(() => {
    if (session?.user) {
      fetch("/api/cart")
        .then((r) => (r.ok ? r.json() : { items: [] }))
        .then((data: { items?: unknown[] }) => {
          setCartCount(data.items?.length ?? 0);
        })
        .catch(() => {});
    } else {
      setCartCount(null);
    }
  }, [session]);

  return (
    <header className="sticky top-0 z-50 bg-[#FAF7F2]/95 backdrop-blur-md supports-[backdrop-filter]:bg-[#FAF7F2]/90 border-b border-stone-200/90">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2.5 font-bold text-xl text-stone-900 group">
            <div className="p-1.5 rounded-xl bg-[#2D5A3D] text-white group-hover:bg-[#234730] transition-colors shadow-xs">
              <Leaf className="h-5 w-5 text-emerald-100" aria-hidden />
            </div>
            <span className="tracking-tight text-lg font-extrabold text-stone-900">
              Green<span className="text-[#2D5A3D]">Market</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-7" aria-label="Main navigation">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-stone-700 hover:text-[#B85D3B] transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* User & Cart Actions */}
          <div className="flex items-center gap-3">
            {session ? (
              <>
                <Link href="/customer/cart" aria-label="Cart" className="relative">
                  <Button variant="ghost" size="icon" className="relative hover:bg-stone-200/60 text-stone-800">
                    <ShoppingCart className="h-5 w-5" />
                    {typeof cartCount === "number" && cartCount > 0 && (
                      <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#B85D3B] px-1 text-[10px] font-bold text-white shadow-xs">
                        {cartCount}
                      </span>
                    )}
                  </Button>
                </Link>

                <div className="relative">
                  <Button
                    variant="ghost"
                    className="flex items-center gap-2 text-xs font-semibold px-2.5 py-1.5 rounded-xl hover:bg-stone-200/60 border border-stone-200 bg-white"
                    onClick={() => setUserMenuOpen((o) => !o)}
                    aria-expanded={userMenuOpen}
                  >
                    <div className="h-6 w-6 rounded-full bg-[#EEF4F0] text-[#2D5A3D] flex items-center justify-center text-xs font-bold">
                      {session.user?.name ? session.user.name.charAt(0).toUpperCase() : "U"}
                    </div>
                    <span className="hidden sm:inline text-stone-900">
                      {session.user?.name?.split(" ")[0]}
                    </span>
                    {role && role !== "CUSTOMER" && (
                      <span className="hidden lg:inline-flex text-[10px] font-bold px-1.5 py-0.2 rounded bg-[#EEF4F0] text-[#2D5A3D]">
                        {role}
                      </span>
                    )}
                    <ChevronDown className="h-3 w-3 text-stone-500" />
                  </Button>

                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-52 rounded-2xl border border-stone-200 bg-white py-1.5 shadow-xl z-50 text-xs">
                      <div className="px-4 py-2 border-b border-stone-100">
                        <p className="font-bold text-stone-900">{session.user?.name}</p>
                        <p className="text-[11px] text-stone-500 truncate">{session.user?.email}</p>
                        <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EEF4F0] text-[#2D5A3D]">
                          Role: {role ?? "CUSTOMER"}
                        </span>
                      </div>

                      <Link
                        href={dashboardHref}
                        className="flex items-center gap-2 px-4 py-2 text-stone-700 hover:bg-[#F4EFE6] hover:text-stone-900 font-medium"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        {role === "ADMIN" ? (
                          <ShieldCheck className="h-4 w-4 text-[#2D5A3D]" />
                        ) : role === "VENDOR" ? (
                          <Store className="h-4 w-4 text-[#2D5A3D]" />
                        ) : (
                          <User className="h-4 w-4 text-[#2D5A3D]" />
                        )}
                        {role === "ADMIN" ? "Admin Control" : role === "VENDOR" ? "Vendor Hub" : "Account Overview"}
                      </Link>

                      <Link
                        href="/customer/profile"
                        className="block px-4 py-2 text-stone-700 hover:bg-[#F4EFE6] hover:text-stone-900 font-medium"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        Profile & Addresses
                      </Link>

                      <Link
                        href="/customer/orders"
                        className="block px-4 py-2 text-stone-700 hover:bg-[#F4EFE6] hover:text-stone-900 font-medium"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        Order History
                      </Link>

                      {role === "CUSTOMER" && (
                        <Link
                          href="/vendor/apply"
                          className="block px-4 py-2 text-[#B85D3B] hover:bg-[#F4EFE6] font-bold"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          Become a Seller &rarr;
                        </Link>
                      )}

                      <hr className="my-1 border-stone-100" />
                      <button
                        onClick={() => {
                          setUserMenuOpen(false);
                          signOut({ callbackUrl: "/" });
                        }}
                        className="block w-full text-left px-4 py-2 text-rose-700 hover:bg-rose-50 font-medium"
                      >
                        Sign out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/auth/login">
                  <Button variant="ghost" size="sm" className="text-xs font-semibold text-stone-700 hover:text-stone-900">
                    Sign in
                  </Button>
                </Link>
                <Link href="/auth/register">
                  <Button size="sm" className="text-xs font-semibold bg-stone-900 text-white hover:bg-stone-800">
                    Get started
                  </Button>
                </Link>
              </div>
            )}

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden text-stone-800"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation Dropdown */}
        {mobileOpen && (
          <nav className={cn("md:hidden pb-4 border-t border-stone-200 pt-3 space-y-1")} aria-label="Mobile navigation">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block py-2 text-sm font-medium text-stone-700 hover:text-[#B85D3B]"
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/vendor/apply"
              className="block py-2 text-sm font-bold text-[#B85D3B]"
              onClick={() => setMobileOpen(false)}
            >
              Sell on GreenMarket
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
