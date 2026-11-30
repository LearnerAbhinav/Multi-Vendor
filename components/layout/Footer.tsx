import Link from "next/link";
import { Leaf } from "lucide-react";

const footerLinks = {
  Marketplace: [
    { label: "Products", href: "/products" },
    { label: "Vendors", href: "/vendors" },
    { label: "Featured", href: "/products?featured=true" },
  ],
  Company: [
    { label: "About Us", href: "/about" },
    { label: "Sustainability", href: "/sustainability" },
    { label: "Careers", href: "/careers" },
  ],
  Sellers: [
    { label: "Sell on GreenMarket", href: "/vendor/apply" },
    { label: "Vendor Guidelines", href: "/vendor/guidelines" },
    { label: "Vendor Dashboard", href: "/vendor" },
  ],
  Support: [
    { label: "Help Center", href: "/help" },
    { label: "Contact Us", href: "/contact" },
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
  ],
};

export default function Footer() {
  return (
    <footer className="bg-stone-900 text-stone-300 mt-auto border-t border-stone-800">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-5">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2 font-bold text-lg text-white mb-4">
              <Leaf className="h-5 w-5 text-emerald-400" />
              GreenMarket
            </Link>
            <p className="text-sm leading-relaxed text-stone-400">
              Connecting conscious consumers with independent sustainable product makers across India.
            </p>
          </div>

          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h3 className="text-sm font-semibold text-white mb-3">{title}</h3>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-stone-400 hover:text-white transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 border-t border-stone-800 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-stone-400">
            &copy; {new Date().getFullYear()} GreenMarket. All rights reserved.
          </p>
          <p className="text-xs text-stone-400">
            Sustainability claims on this platform are vendor-provided and have not been independently verified by GreenMarket unless explicitly stated.
          </p>
        </div>
      </div>
    </footer>
  );
}
