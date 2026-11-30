"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema } from "@/lib/validations";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Leaf } from "lucide-react";

type FormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const [serverError, setServerError] = useState("");
  const searchParams = useSearchParams();
  const router = useRouter();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/";

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(data: FormData) {
    setServerError("");
    const result = await signIn("credentials", {
      email: data.email,
      password: data.password,
      redirect: false,
    });

    if (result?.error) {
      setServerError("Invalid email or password.");
    } else {
      router.push(callbackUrl);
      router.refresh();
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAF7F2] px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 text-2xl font-extrabold text-stone-900">
            <Leaf className="h-7 w-7 text-[#2D5A3D]" />
            GreenMarket
          </Link>
          <h1 className="mt-4 text-2xl font-bold text-stone-900">Welcome back</h1>
          <p className="mt-1 text-sm text-stone-600">
            Don&apos;t have an account?{" "}
            <Link href="/auth/register" className="text-[#B85D3B] font-semibold hover:underline">
              Sign up free
            </Link>
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {serverError && (
              <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-800">
                {serverError}
              </div>
            )}

            {searchParams.get("error") === "CredentialsSignin" && (
              <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-sm text-amber-800">
                Invalid credentials. Please try again.
              </div>
            )}

            <Input
              label="Email Address"
              type="email"
              placeholder="priya@example.com"
              autoComplete="email"
              error={errors.email?.message}
              {...register("email")}
            />

            <Input
              label="Password"
              type="password"
              placeholder="Your password"
              autoComplete="current-password"
              error={errors.password?.message}
              {...register("password")}
            />

            <Button type="submit" className="w-full bg-[#B85D3B] hover:bg-[#9E4C2E] text-white" loading={isSubmitting}>
              Sign in
            </Button>
          </form>

          {/* Demo accounts */}
          <div className="mt-6 pt-5 border-t border-stone-100">
            <p className="text-xs text-center text-stone-500 mb-3">Demo accounts</p>
            <div className="space-y-2 text-xs text-stone-700">
              {[
                { label: "Customer", email: "customer@demo.com", pw: "Demo1234!" },
                { label: "Vendor", email: "vendor@demo.com", pw: "Demo1234!" },
                { label: "Admin", email: "admin@demo.com", pw: "Demo1234!" },
              ].map((acc) => (
                <div key={acc.email} className="flex items-center justify-between bg-[#FAF7F2] border border-stone-200/70 rounded-lg px-3 py-2">
                  <span className="font-medium">{acc.label}</span>
                  <div className="text-right font-mono text-stone-600">
                    <div>{acc.email}</div>
                    <div>{acc.pw}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
