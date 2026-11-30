# 🚀 GreenMarket Production Deployment Guide

This guide walks you through deploying **GreenMarket** to production.

---

## 📋 Pre-Deployment Checklist

- [x] Production build passes with 0 errors (`npx next build --webpack`)
- [x] TypeScript compiler passes with 0 errors (`npx tsc --noEmit`)
- [x] Edge-compatible middleware (`auth.config.ts`) configured
- [x] Security headers added (CSP, Frame Options, XSS Protection, Referrer Policy)
- [x] Custom branded 404 (`app/not-found.tsx`) and 500 error boundary (`app/error.tsx`)
- [x] Groq AI Chatbot (`EcoGuide`) and AI search configured with mock fallback
- [x] Automatic Prisma Client generation via `postinstall` script

---

## 🔑 Required Production Environment Variables

Configure these variables in your hosting environment (e.g., Vercel Project Settings or `.env.production`):

| Variable | Description | Example / Note |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection pool URL | `postgresql://user:pass@host:5432/db?sslmode=require` |
| `AUTH_SECRET` | 32+ character random secret for JWTs | Generate: `openssl rand -base64 32` |
| `AUTH_URL` | Public canonical URL of your site | `https://greenmarket.yourdomain.com` |
| `NEXTAUTH_URL` | Same as `AUTH_URL` (for Auth.js) | `https://greenmarket.yourdomain.com` |
| `AI_PROVIDER` | AI provider engine | `groq` (or `openai` / `gemini` / `mock`) |
| `GROQ_API_KEY` | Private Groq API key | `gsk_...` |
| `GROQ_MODEL` | Groq inference model | `openai/gpt-oss-120b` |
| `NEXT_PUBLIC_APP_URL` | Public site URL | `https://greenmarket.yourdomain.com` |
| `NEXT_PUBLIC_APP_NAME`| Site display name | `GreenMarket` |
| `NEXT_PUBLIC_CURRENCY`| Base currency code | `INR` |
| `NEXT_PUBLIC_CURRENCY_SYMBOL`| Base currency symbol | `₹` |

---

## Option 1: Deploy on Vercel + Neon / Supabase (Recommended)

### 1. Database Setup
1. Create a free PostgreSQL database on [Neon.tech](https://neon.tech) or [Supabase](https://supabase.com).
2. Copy the connection string (`DATABASE_URL`).
3. Run the schema push and seed data from your terminal:
   ```bash
   DATABASE_URL="your_remote_db_url" npx prisma db push
   DATABASE_URL="your_remote_db_url" npm run db:seed
   ```

### 2. Deploy to Vercel
1. Push your repository to GitHub, GitLab, or Bitbucket.
2. In the [Vercel Dashboard](https://vercel.com/new), select your repository.
3. In **Environment Variables**, add the required variables listed in the table above.
4. Set the Build Command:
   ```bash
   npx next build --webpack
   ```
5. Click **Deploy**. Vercel will build and deploy the application globally.

---

## Option 2: Deploy with Docker / VPS (AWS, DigitalOcean, Hetzner, Railway)

### 1. Using Docker Compose (Single Host)
On your server with Docker and Docker Compose installed:
1. Clone the repository:
   ```bash
   git clone <your-repo-url>
   cd greenmarket
   ```
2. Create your `.env` file with your Groq API key and random secret:
   ```bash
   cp .env.example .env
   # Edit .env with your production values
   ```
3. Start the application and PostgreSQL database:
   ```bash
   docker compose up -d --build
   ```
4. Push database schema and seed:
   ```bash
   docker compose exec app npx prisma db push
   docker compose exec app npm run db:seed
   ```
5. Your application is now live on port `3000` (can be put behind Nginx or Caddy with SSL).

---

## 🧪 Post-Deployment Verification (Smoke Tests)

After going live, verify the core paths:

1. **Homepage & Catalog**: Visit `/` and `/products` to verify category navigation and product cards render.
2. **AI Search**: Search for natural language queries like `"bamboo toothbrush under 500"` in the search bar.
3. **EcoGuide AI Chatbot**: Click the floating leaf button in the bottom right corner and ask a question.
4. **Auth Flow**: Register a new user at `/auth/register` and login at `/auth/login`.
5. **Vendor Portal**: Apply at `/vendor/apply` and login as vendor (`vendor@greenmarket.in` / `Vendor@123`).
6. **Admin Panel**: Visit `/admin` logged in as admin (`admin@greenmarket.in` / `Admin@123`).
7. **Checkout & Invoice**: Place an order and download or view the order invoice at `/customer/orders/[id]/invoice`.
