"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { registerSchema } from "@/lib/validations";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Leaf } from "lucide-react";

type FormData = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const [serverError, setServerError] = useState("");
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    defaultValues: {
      role: "CUSTOMER",
    },
  });

  const role = watch("role", "CUSTOMER");

  async function onSubmit(data: FormData) {
    setServerError("");
    const result = registerSchema.safeParse(data);
    if (!result.success) {
      setServerError(result.error.issues[0]?.message || "Validation failed");
      return;
    }

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(result.data),
      });

      const json = await res.json() as { error?: string };
      if (!res.ok) {
        setServerError(json.error ?? "Registration failed");
        return;
      }

      setSuccess(true);
      setTimeout(() => router.push("/auth/login"), 2000);
    } catch {
      setServerError("Something went wrong. Please try again.");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAF7F2] px-4 py-12">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 text-2xl font-extrabold text-stone-900">
            <Leaf className="h-7 w-7 text-[#2D5A3D]" />
            GreenMarket
          </Link>
          <h1 className="mt-4 text-2xl font-bold text-stone-900">Create your account</h1>
          <p className="mt-1 text-sm text-stone-600">
            Already have an account?{" "}
            <Link href="/auth/login" className="text-[#B85D3B] font-semibold hover:underline">
              Sign in
            </Link>
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-8">
          {success ? (
            <div className="text-center py-8">
              <h2 className="text-lg font-semibold text-stone-900 mb-2">Account created!</h2>
              <p className="text-sm text-stone-600">Redirecting you to sign in…</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              {serverError && (
                <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-800">
                  {serverError}
                </div>
              )}

              <Input
                label="Full Name"
                type="text"
                placeholder="Priya Sharma"
                error={errors.name?.message}
                {...register("name", { required: "Name is required" })}
              />

              <Input
                label="Email Address"
                type="email"
                placeholder="priya@example.com"
                error={errors.email?.message}
                {...register("email", { required: "Email is required" })}
              />

              <Input
                label="Password"
                type="password"
                placeholder="Min. 8 characters"
                error={errors.password?.message}
                {...register("password", { required: "Password is required" })}
              />

              <Input
                label="Confirm Password"
                type="password"
                placeholder="Repeat password"
                error={errors.confirmPassword?.message}
                {...register("confirmPassword", { required: "Please confirm password" })}
              />

              {/* Role selector */}
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">
                  I want to…
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { value: "CUSTOMER", label: "Shop", desc: "Buy sustainable products" },
                    { value: "VENDOR", label: "Sell", desc: "List my products" },
                  ].map((opt) => (
                    <label
                      key={opt.value}
                      className={`flex flex-col items-center border-2 rounded-xl p-4 cursor-pointer transition-colors ${
                        role === opt.value
                          ? "border-[#2D5A3D] bg-[#EEF4F0]"
                          : "border-stone-200 hover:border-stone-300"
                      }`}
                    >
                      <input
                        type="radio"
                        value={opt.value}
                        className="sr-only"
                        {...register("role")}
                      />
                      <span className="text-sm font-bold text-stone-900">{opt.label}</span>
                      <span className="text-xs text-stone-600 text-center mt-0.5">{opt.desc}</span>
                    </label>
                  ))}
                </div>
              </div>

              <Button type="submit" className="w-full bg-[#B85D3B] hover:bg-[#9E4C2E] text-white" loading={isSubmitting}>
                Create Account
              </Button>

              <p className="text-xs text-center text-stone-500">
                By registering, you agree to our{" "}
                <Link href="/terms" className="text-[#B85D3B] hover:underline">Terms of Service</Link>{" "}
                and{" "}
                <Link href="/privacy" className="text-[#B85D3B] hover:underline">Privacy Policy</Link>.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
