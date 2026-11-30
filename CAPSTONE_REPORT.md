# Capstone Project Report: GreenMarket
**AI-Powered Multi-Vendor Sustainable Products Marketplace**

---

## 1. Problem Statement & Motivation
Consumer demand for sustainable and zero-waste products has risen rapidly. However, shoppers frequently confront two major bottlenecks:
1. **Greenwashing and ambiguous claims:** Products often advertise vague terms like "eco-friendly" or "natural" without quantifiable materials, packaging, or verified certifications.
2. **High friction in product discovery:** Traditional keyword search fails when shoppers search with complex environmental constraints (e.g., *"plastic-free lunch containers under ₹1,000"*).
3. **Small vendor listing overhead:** Sustainable micro-enterprises and artisans lack copywriters and often struggle to articulate their lifecycle and material facts effectively.

---

## 2. Objectives & Project Scope
- **Multi-Vendor Architecture:** Enable independent eco-friendly sellers to onboard, manage inventory, list products, and fulfill customer orders.
- **AI-Powered Discovery Guardrails:** Convert conversational natural-language queries into strict SQL/Prisma database filters without ever allowing the AI model to hallucinate inventory, prices, or product specifications.
- **Anti-Greenwashing Description Assistant:** Enable vendors to generate compelling copy strictly grounded in vendor-supplied factual attributes, accompanied by transparent warning flags and mandatory review prior to publishing.
- **Role-Based Security & Decimal Calculations:** Strict RBAC separating Customers, Vendors, and Administrators, with server-computed financial decimals preventing client-side price tampering.

---

## 3. System Architecture & Tech Stack

```mermaid
flowchart TD
    Client["Client (Next.js 15 App Router / Tailwind CSS)"]
    API["Server Route Handlers & Auth.js (NextAuth v5)"]
    AI["AI Service Layer (Mock / OpenAI / Gemini)"]
    DB[("PostgreSQL Database via Prisma ORM")]

    Client -->|HTTPS / JWT Session| API
    API -->|Prompt & Extraction Guardrails| AI
    AI -->|Structured JSON Filters / Copy| API
    API -->|Type-safe Query / Mutation| DB
```

- **Frontend & Routing:** Next.js 15 App Router with TypeScript and Tailwind CSS.
- **ORM & Data Layer:** Prisma ORM connected to PostgreSQL.
- **Authentication:** Auth.js with JWT session strategy, secure bcrypt password hashing, and role checks in middleware and API routes.
- **AI Integration:** Server-side `AIProvider` contract with automatic fallback to keyword search upon timeout or provider error.

---

## 4. Relational Database Design
The Prisma schema defines relational models across 11 core entities:
1. `User` & `Account` / `Session` (Auth.js role-enabled authentication).
2. `VendorProfile` (Store credentials, verification status, metrics).
3. `Category` (Nested hierarchical taxonomy).
4. `Product` & `ProductImage` (Listings and assets).
5. `Inventory` (Real-time stock tracking with reserve locks).
6. `SustainabilityAttributes` (Structured materials, packaging, origins, certifications, lifespan, and vendor claims).
7. `Cart` & `CartItem` (Persisted multi-vendor shopping cart).
8. `Order` & `OrderItem` (Financial snapshot, server-computed tax and totals).
9. `Review` (Enforces verified buyer constraints).
10. `Address` (Customer delivery endpoints).

---

## 5. AI Integration & Safety Guardrails
### 5.1 Natural Language Search Guardrails
- **Input:** `"plastic-free lunch containers under ₹1,000"`
- **Transformation:** The AI service parses criteria into `{ category: "kitchen-dining", maxPrice: 1000, materials: ["plastic-free"] }`.
- **Database Search:** Prisma queries the real PostgreSQL database using indexed fields. The AI never invents or renders products directly.
- **Fallback:** If the AI service fails or times out, the search automatically falls back to standard text matching.

### 5.2 Vendor Description Assistant & Safety Check
- **Context Injection:** Only vendor-provided facts (name, category, materials, certifications, packaging) are sent to the model.
- **Flagging System:** The model flags missing data points (e.g., missing packaging information or lack of verifiable third-party certification).
- **Mandatory Vendor Confirmation:** The client interface requires explicit vendor approval and manual editing before the listing can be published.

---

## 6. Evaluation & Results
- **Functional Testing:** Verified registration, multi-role dashboard access, product additions, stock reservation during checkout, and purchase-verified reviews.
- **Resilience:** Tested AI fallback by disconnecting network access; system seamlessly switched to keyword query execution without crashing.
- **Security:** Verified that non-admin accounts cannot access `/api/admin/*` endpoints and vendors cannot modify another vendor's products.

---

## 7. Limitations & Future Work
- **Future Enhancements:**
  - Automated integration with international certification registries (e.g., GOTS API verification).
  - Webhooks for third-party shipping couriers to track carbon-offset delivery status.
  - Multi-image upload direct to S3/Cloudflare R2 object storage.
