import { z } from "zod";

// ─── Auth ─────────────────────────────────────────────────────────────────────

export const registerSchema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Invalid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
    role: z.enum(["CUSTOMER", "VENDOR"]).default("CUSTOMER"),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

// ─── Vendor ───────────────────────────────────────────────────────────────────

export const vendorApplicationSchema = z.object({
  storeName: z.string().min(2, "Store name must be at least 2 characters"),
  description: z.string().min(50, "Please provide at least 50 characters describing your store"),
  website: z.string().url().optional().or(z.literal("")),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  sustainabilityStatement: z.string().min(50, "Please describe your sustainability practices (at least 50 characters)"),
  certifications: z.array(z.string()).default([]),
});

// ─── Product ──────────────────────────────────────────────────────────────────

export const productSchema = z.object({
  name: z.string().min(3, "Product name must be at least 3 characters"),
  categoryId: z.string().min(1, "Please select a category"),
  shortDescription: z.string().max(160, "Short description max 160 characters").optional(),
  description: z.string().min(50, "Description must be at least 50 characters"),
  price: z.coerce.number().positive("Price must be positive"),
  compareAtPrice: z.coerce.number().positive().optional().or(z.literal(0)),
  sku: z.string().optional(),
  tags: z.array(z.string()).default([]),
  status: z.enum(["DRAFT", "PENDING_REVIEW", "ACTIVE"]).default("DRAFT"),
  // Sustainability
  materials: z.array(z.string()).default([]),
  packaging: z.string().optional(),
  origin: z.string().optional(),
  certifications: z.array(z.string()).default([]),
  carbonFootprint: z.string().optional(),
  lifespan: z.string().optional(),
  endOfLife: z.string().optional(),
  vendorClaims: z.array(z.string()).default([]),
  // Inventory
  quantity: z.coerce.number().int().min(0).default(0),
  trackInventory: z.boolean().default(true),
  allowBackorder: z.boolean().default(false),
  lowStockAlert: z.coerce.number().int().min(0).default(5),
});

// ─── Review ───────────────────────────────────────────────────────────────────

export const reviewSchema = z.object({
  productId: z.string(),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().max(100).optional(),
  body: z.string().min(10, "Review must be at least 10 characters").max(1000),
});

// ─── Address ──────────────────────────────────────────────────────────────────

export const addressSchema = z.object({
  fullName: z.string().min(2),
  phone: z.string().min(10, "Enter a valid phone number"),
  line1: z.string().min(5, "Enter a valid address"),
  line2: z.string().optional(),
  city: z.string().min(2),
  state: z.string().min(2),
  pincode: z.string().regex(/^\d{6}$/, "Enter a valid 6-digit pincode"),
  country: z.string().default("India"),
  isDefault: z.boolean().default(false),
});

// ─── Checkout ─────────────────────────────────────────────────────────────────

export const checkoutSchema = z.object({
  addressId: z.string().min(1, "Please select a delivery address"),
  paymentMethod: z.enum(["cod", "online"]).default("cod"),
  notes: z.string().max(500).optional(),
});

// ─── AI Search ───────────────────────────────────────────────────────────────

export const aiSearchSchema = z.object({
  query: z.string().min(3, "Search query too short").max(300),
});

// ─── AI Description Assistant ─────────────────────────────────────────────────

export const aiDescriptionSchema = z.object({
  productName: z.string().min(2),
  category: z.string(),
  materials: z.array(z.string()),
  packaging: z.string().optional(),
  origin: z.string().optional(),
  certifications: z.array(z.string()),
  keyFeatures: z.string().min(10, "Please describe the key features"),
  targetUse: z.string().optional(),
});
