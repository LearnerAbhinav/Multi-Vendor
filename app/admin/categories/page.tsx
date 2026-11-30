"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Spinner, Alert } from "@/components/ui/index";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ShoppingBag, ArrowLeft, Plus, CheckCircle2 } from "lucide-react";
import CategoryIcon from "@/components/ui/CategoryIcon";

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  _count: {
    products: number;
  };
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  async function loadCategories() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/categories");
      if (res.ok) {
        const data = (await res.json()) as { categories: CategoryItem[] };
        setCategories(data.categories || []);
      }
    } catch {
      setCategories([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadCategories();
  }, []);

  async function handleCreateCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;

    setSubmitting(true);
    setMessage(null);

    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newName, description: newDescription }),
      });

      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        throw new Error(data.error || "Failed to create category");
      }

      setMessage({ text: "Category added successfully!", type: "success" });
      setNewName("");
      setNewDescription("");
      setShowAddModal(false);
      await loadCategories();
    } catch (err) {
      setMessage({ text: (err as Error).message, type: "error" });
    } finally {
      setSubmitting(false);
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
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link href="/admin">
              <Button variant="ghost" size="sm" className="gap-1 p-0 h-auto text-stone-500 hover:text-stone-900">
                <ArrowLeft className="h-3.5 w-3.5" /> Dashboard
              </Button>
            </Link>
          </div>
          <h1 className="text-2xl font-bold text-stone-900">Category Taxonomy Management</h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Organize catalog departments and manage product classification schemas.
          </p>
        </div>

        <Button
          onClick={() => setShowAddModal(!showAddModal)}
          className="gap-2 bg-[#2D5A3D] hover:bg-[#234730] text-white shadow-xs"
        >
          <Plus className="h-4 w-4" /> Add Category
        </Button>
      </div>

      {message && (
        <Alert variant={message.type === "success" ? "success" : "error"} className="mb-6">
          {message.text}
        </Alert>
      )}

      {/* Add Category Form Card */}
      {showAddModal && (
        <div className="bg-[#EEF4F0] border border-[#C8DCD0] rounded-2xl p-6 mb-8">
          <h3 className="font-bold text-stone-900 text-sm mb-4">Create New Marketplace Category</h3>
          <form onSubmit={handleCreateCategory} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Category Name *"
                placeholder="e.g. Zero-Waste Cleaners"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                required
              />
              <Input
                label="Description"
                placeholder="Brief summary of products in this category"
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit" size="sm" loading={submitting} className="bg-[#2D5A3D] text-white">
                Save Category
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

      {/* Categories Table */}
      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-stone-600">
            <thead className="bg-stone-50 text-[11px] font-bold text-stone-700 uppercase border-b border-stone-200">
              <tr>
                <th className="px-6 py-3.5">Category</th>
                <th className="px-6 py-3.5">Slug Identifier</th>
                <th className="px-6 py-3.5">Description</th>
                <th className="px-6 py-3.5 text-center">Active Products</th>
                <th className="px-6 py-3.5 text-right">Marketplace Link</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {categories.map((c) => (
                <tr key={c.id} className="hover:bg-stone-50/50 transition-colors">
                  <td className="px-6 py-4 font-semibold text-stone-900 flex items-center gap-3">
                    <CategoryIcon slug={c.slug} className="h-5 w-5 text-[#2D5A3D]" />
                    <span>{c.name}</span>
                  </td>
                  <td className="px-6 py-4 font-mono text-stone-500">{c.slug}</td>
                  <td className="px-6 py-4 text-stone-600">{c.description || "—"}</td>
                  <td className="px-6 py-4 text-center font-bold text-stone-900">
                    {c._count.products}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Link href={`/products?category=${c.slug}`} className="text-[#B85D3B] hover:underline font-medium">
                      Browse &rarr;
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
