import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { SessionProvider } from "next-auth/react";
import { auth } from "@/auth";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import AIChatWidget from "@/components/chat/AIChatWidget";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    template: "%s | GreenMarket",
    default: "GreenMarket — AI-Powered Sustainable Products Marketplace",
  },
  description:
    "Discover and buy sustainable products from verified vendors. Use AI-powered natural language search to find exactly what you need.",
  keywords: ["sustainable", "eco-friendly", "marketplace", "green", "organic", "recycled"],
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  return (
    <html lang="en" className="scroll-smooth">
      <body className={`${inter.className} min-h-screen flex flex-col bg-[#FAF7F2] text-stone-900 antialiased`}>
        <SessionProvider session={session}>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <AIChatWidget />
        </SessionProvider>
      </body>
    </html>
  );
}
