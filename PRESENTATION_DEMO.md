# Capstone Presentation & Demo Walkthrough: GreenMarket

## ⏱️ Presentation Outline (10-Minute Structure)

| Time | Slide / Topic | Key Talking Points |
|---|---|---|
| **00:00 - 01:30** | **The Problem** | Greenwashing epidemic, difficulty searching for sustainable materials, small vendors struggling with technical listing copy. |
| **01:30 - 03:00** | **Our Solution: GreenMarket** | Multi-vendor marketplace with transparent sustainability criteria & guardrailed AI features. |
| **03:00 - 05:00** | **System Architecture & Relational Design** | Next.js 15 App Router, PostgreSQL + Prisma, Auth.js RBAC, server-side decimal math. |
| **05:00 - 07:30** | **Live Interactive Demonstration** | 1. Customer AI natural-language search<br>2. Vendor AI description drafting<br>3. Admin vendor verification & checkout flow. |
| **07:30 - 09:00** | **AI Safety & Anti-Greenwashing Guardrails** | Why AI must never invent products/claims, DB-backed query isolation, fallback strategies. |
| **09:00 - 10:00** | **Evaluation & Future Scope** | Testing results, limitations, future roadmap (API-backed certification checks). |

---

## 🎬 Step-by-Step Live Demo Script

### Act 1: The Customer Experience
1. **Homepage Discovery:**
   - Navigate to `http://localhost:3000`. Show the clean, responsive eco-themed UI.
   - Click into the AI Search bar and enter:
     > `"plastic-free lunch containers under ₹1,000"`
   - Observe how the AI parses the query into structured filters (`Category: Kitchen`, `Max Price: ₹1,000`, `Material: Plastic-Free`).
   - Highlight that the products displayed come directly from PostgreSQL — no hallucinated products or fake prices.
2. **Product Details & Sustainability Attributes:**
   - Click the **Stainless Steel Lunch Box (3-Tier)**.
   - Show the **Sustainability Details Card**: structured materials, packaging, origin, and certifications.
   - Point out the disclaimer: *"Sustainability information is vendor-provided; GreenMarket has verified this listing."*
3. **Cart & Checkout:**
   - Add the product to cart and navigate to `/customer/cart`.
   - Show dynamic calculation of subtotal, 18% GST, and free shipping on orders above ₹500.
   - Proceed to `/customer/checkout`, select an address and place the order with COD.

---

### Act 2: The Vendor Experience
1. **Sign in as Vendor:**
   - Sign in with `vendor@demo.com` / `Demo1234!`.
   - Navigate to `/vendor`. View sales summaries, active products, and recent orders.
2. **AI Listing Assistant Demo:**
   - Click **Add Product** (`/vendor/products/new`).
   - Fill in name: `"Handmade Neem Wood Comb"`, Category: `Personal Care`.
   - Materials: `"100% natural neem wood"`, Packaging: `"Recycled paper"`.
   - Click **AI Draft**. Show the AI generating a factual description strictly based on these facts.
   - Point out the review warning flags: *"No certifications listed. Only add certifications you can verify."*
   - Show that the vendor must click **Use This Draft** and can edit it before saving.

---

### Act 3: The Administrator Experience
1. **Sign in as Admin:**
   - Sign in with `admin@demo.com` / `Demo1234!`.
   - Navigate to `/admin`. Show the platform-wide revenue and pending applications counter.
2. **Vendor Moderation:**
   - Open `/admin/vendors`. View pending vendor applications (`NaturaNest`).
   - Inspect their sustainability statement and click **Approve**.
   - Show how the vendor is immediately unlocked to list products on the marketplace.
