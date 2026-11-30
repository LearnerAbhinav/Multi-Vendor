# GreenMarket: AI-Powered Multi-Vendor Sustainable Products Marketplace

GreenMarket is a full-stack, enterprise-grade multi-vendor marketplace dedicated to verified sustainable and eco-friendly products. It integrates server-side LLM services for conversational product discovery and an AI listing assistant that safeguards against greenwashing and fabricated environmental claims.

---

## 🌟 Key Highlights

1. **AI Natural Language Product Search**
   - Natural language queries like *"plastic-free lunch containers under ₹1,000"* or *"organic cotton bags for kitchen"* are converted into structured SQL/Prisma database filters server-side.
   - Products returned are guaranteed to be authentic catalog items from the database — never hallucinated products or prices.
   - Includes full fallback to standard keyword matching if AI services are unavailable or timeout.

2. **AI Vendor Description Assistant**
   - Assists vendors in drafting high-converting, factual product descriptions.
   - Operates strictly on vendor-provided facts (materials, packaging, certifications, origin).
   - Flags unverified or missing claims, requiring mandatory vendor review and editing before publication.

3. **Multi-Role RBAC (Role-Based Access Control)**
   - **Customer:** Product discovery, comparative sustainability view, shopping cart, checkout, order tracking, and purchase-verified reviews.
   - **Vendor:** Store application, catalog management, inventory tracking, AI description assistant, order fulfillments, and revenue metrics.
   - **Administrator:** Vendor application review, review moderation, catalog verification, and platform revenue metrics.

4. **Transparent Sustainability Verification**
   - Structured sustainability attributes (materials, packaging, certifications, end-of-life disposal, lifespan, carbon footprint).
   - Clear distinction between vendor claims and admin-verified claims.

---

## 🛠️ Tech Stack

- **Framework:** Next.js 15+ (App Router, Server Components & Route Handlers)
- **Language:** TypeScript
- **Styling:** Tailwind CSS & Lucide Icons
- **Database & ORM:** PostgreSQL with Prisma ORM
- **Authentication:** Auth.js (NextAuth v5 beta) with JWT sessions & bcrypt password hashing
- **Validation:** Zod schemas shared across client & server
- **AI Engine:** Pluggable AI Service (`groq` [Free Llama 3.3], `mock`, `openai`, `gemini`)

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js (v18+ or v22 LTS recommended)
- PostgreSQL database instance (local or hosted, e.g. Neon, Supabase)

### 2. Environment Setup
Copy the example environment configuration:
```bash
cp .env.example .env
```

Ensure your `.env` contains:
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/greenmarket"
AUTH_SECRET="a-secure-random-32-byte-base64-string"
AUTH_URL="http://localhost:3000"
NEXTAUTH_URL="http://localhost:3000"

# AI Provider ("groq" recommended for free fast inference; "openai", "gemini", or "mock")
AI_PROVIDER="groq"
GROQ_API_KEY="your-free-groq-api-key-from-console.groq.com"
GROQ_MODEL="llama-3.3-70b-versatile"
OPENAI_API_KEY=""
GEMINI_API_KEY=""
```

### 3. Database Migration & Seed
Run Prisma migrations and seed the demo data:
```bash
npx prisma db push
npx ts-node --compiler-options '{"module":"CommonJS"}' prisma/seed.ts
# or run with: npx prisma db seed
```

### 4. Running the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 👥 Demo User Accounts

| Role | Email | Password | Access / Features |
|---|---|---|---|
| **Customer** | `customer@demo.com` | `Demo1234!` | Product search, AI filters, Cart, Checkout, Order History, Reviews |
| **Vendor** | `vendor@demo.com` | `Demo1234!` | Store dashboard, Product management, AI description generator |
| **Vendor 2** | `vendor2@demo.com` | `Demo1234!` | Zero-waste kitchenware vendor account |
| **Admin** | `admin@demo.com` | `Demo1234!` | Vendor application reviews, Catalog moderation, Sales stats |

---

## 📡 API Endpoints Overview

- `POST /api/auth/register` — User registration with role selection.
- `POST /api/ai/search` — Natural language query conversion to Prisma DB filters.
- `POST /api/ai/describe` — Vendor product description generator from structured facts.
- `GET/POST /api/products` — Filtered catalog listing and product creation.
- `GET/POST/DELETE /api/cart` — Customer shopping cart session synchronization.
- `POST /api/orders` — Server-side checkout calculation and inventory reservation.
- `POST /api/reviews` — Purchase-verified product reviews.
- `GET/PATCH /api/admin/vendors` — Administrative review and approval of vendor applications.

---

## 📜 Capstone Project Documentation
For in-depth architectural analysis, database schemas, AI guardrails, and capstone presentation notes:
- See `CAPSTONE_REPORT.md`
- See `PRESENTATION_DEMO.md`
