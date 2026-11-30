import { NextResponse } from "next/server";
import { getAIProvider } from "@/lib/ai/provider";
import { prisma } from "@/lib/prisma";

export interface ChatProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice: number | null;
  image: string | null;
  vendorName: string;
  categoryName: string;
  certifications: string[];
  inStock: boolean;
}

const GREETING_REGEX =
  /^(hi|hello|hey|hii+|namaste|good\s+(morning|afternoon|evening)|greetings|yo|sup)[!.,\s]*$/i;

function buildSystemPrompt(catalogText: string): string {
  return `You are EcoGuide, GreenMarket's real AI shopping agent for a sustainable products marketplace based in India.

You help shoppers:
- Discover and directly buy verified eco-friendly and plastic-free products from our live store catalog
- Understand sustainability certifications (GOTS, FSC, Fair Trade, BIS, Oeko-Tex, etc.)
- Compare prices (in Indian Rupees ₹), materials, and categories
- Learn about vendor sustainability standards

LIVE STORE CATALOG:
${catalogText || "(Catalog temporarily unavailable — suggest browsing /products)"}

RULES:
- Act like a knowledgeable, helpful personal shopping agent.
- Use ONLY products, prices, slugs, vendors, and certifications from the LIVE STORE CATALOG above. Never invent product names, prices, slugs, or certifications.
- Keep responses friendly, helpful, and concise (under 180 words unless detailed comparison is requested).
- Use markdown for formatting: **bold** for emphasis, bullet points for lists.
- Whenever you recommend or mention one or more specific products from the LIVE STORE CATALOG, you MUST append a final line at the very end of your message in this exact format:
  [[PRODUCTS:slug-1,slug-2]]
  Use up to 4 exact slugs from the catalog. Do NOT wrap it in backticks or markdown.
- If the user is just greeting you or asking a general question without needing a product recommendation, omit the [[PRODUCTS:...]] line completely.
- Sign off warmly as "EcoGuide 🌿" (placed right before the [[PRODUCTS:...]] line when present).`;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      messages: { role: string; content: string }[];
    };

    if (!body.messages || !Array.isArray(body.messages)) {
      return NextResponse.json({ error: "Invalid messages" }, { status: 400 });
    }

    const catalog: ChatProduct[] = [];
    const catalogLines: string[] = [];

    try {
      const dbProducts = await prisma.product.findMany({
        where: {
          status: "ACTIVE",
          vendor: { status: "APPROVED" },
        },
        orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
        take: 50,
        select: {
          id: true,
          name: true,
          slug: true,
          shortDescription: true,
          price: true,
          compareAtPrice: true,
          tags: true,
          category: { select: { name: true, slug: true } },
          vendor: { select: { storeName: true, slug: true } },
          images: {
            orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
            take: 1,
            select: { url: true },
          },
          sustainability: {
            select: {
              materials: true,
              certifications: true,
              adminVerified: true,
            },
          },
          inventory: {
            select: {
              quantity: true,
              reservedQuantity: true,
              allowBackorder: true,
            },
          },
        },
      });

      for (const p of dbProducts) {
        const price = Number(p.price);
        const compareAtPrice = p.compareAtPrice ? Number(p.compareAtPrice) : null;
        const inStock = p.inventory
          ? p.inventory.allowBackorder ||
            p.inventory.quantity - p.inventory.reservedQuantity > 0
          : true;
        const certifications = p.sustainability?.certifications ?? [];
        const materials = p.sustainability?.materials?.join(", ") || "none";
        const shortDesc = p.shortDescription
          ? p.shortDescription.replace(/\s+/g, " ").trim().slice(0, 100)
          : p.tags.slice(0, 4).join(", ");

        const item: ChatProduct = {
          id: p.id,
          name: p.name,
          slug: p.slug,
          price,
          compareAtPrice,
          image: p.images[0]?.url ?? null,
          vendorName: p.vendor.storeName,
          categoryName: p.category.name,
          certifications,
          inStock,
        };
        catalog.push(item);

        catalogLines.push(
          `- slug: ${item.slug} | name: ${item.name} | price: ₹${item.price} | category: ${item.categoryName} | vendor: ${item.vendorName} | inStock: ${item.inStock} | certs: ${certifications.join(", ") || "none"} | materials: ${materials} | desc: ${shortDesc}`
        );
      }
    } catch (dbErr) {
      console.warn(
        "[Chat API] Catalog fetch failed, continuing without catalog:",
        (dbErr as Error).message
      );
    }

    const catalogBySlug = new Map<string, ChatProduct>(
      catalog.map((p) => [p.slug.toLowerCase(), p])
    );

    const recentMessages = body.messages
      .slice(-10)
      .map((m) => ({ role: m.role, content: m.content }));

    const messages = [
      { role: "system", content: buildSystemPrompt(catalogLines.join("\n")) },
      ...recentMessages,
    ];

    const ai = getAIProvider();
    const rawReply = await ai.chat(messages);

    // 1. Extract [[PRODUCTS:slug-1,slug-2]] tags
    const orderedSlugs: string[] = [];
    const seenSlugs = new Set<string>();
    const addSlug = (slug: string) => {
      const normalized = slug.trim().toLowerCase();
      if (normalized && catalogBySlug.has(normalized) && !seenSlugs.has(normalized)) {
        seenSlugs.add(normalized);
        orderedSlugs.push(normalized);
      }
    };

    let hasExplicitProductSignal = false;
    const tagRegex = /\[\[PRODUCTS:([^\]]*)\]\]/gi;
    let tagMatch: RegExpExecArray | null;
    while ((tagMatch = tagRegex.exec(rawReply)) !== null) {
      hasExplicitProductSignal = true;
      const parts = tagMatch[1].split(",");
      for (const part of parts) {
        addSlug(part);
      }
    }

    // Strip all [[PRODUCTS:...]] tags cleanly from reply
    const cleanReply = rawReply
      .replace(/\[\[PRODUCTS:[^\]]*\]\]/gi, "")
      .replace(/\n{3,}/g, "\n\n")
      .trim();

    // 2. Scan for /products/<slug> links
    const linkRegex = /\/products\/([a-z0-9-]+)/gi;
    let linkMatch: RegExpExecArray | null;
    while ((linkMatch = linkRegex.exec(cleanReply)) !== null) {
      hasExplicitProductSignal = true;
      addSlug(linkMatch[1]);
    }

    // 3. Scan for exact case-insensitive catalog product names (useful for mock fallback or un-tagged replies)
    const lastUserMessage =
      [...recentMessages].reverse().find((m) => m.role === "user")?.content.trim() ?? "";
    const isPureGreeting = GREETING_REGEX.test(lastUserMessage);

    if (!isPureGreeting || hasExplicitProductSignal) {
      const lowerReply = cleanReply.toLowerCase();
      for (const p of catalog) {
        if (orderedSlugs.length >= 4) break;
        if (lowerReply.includes(p.name.toLowerCase())) {
          addSlug(p.slug);
        }
      }
    }

    const matchedProducts =
      isPureGreeting && !hasExplicitProductSignal
        ? []
        : orderedSlugs
            .slice(0, 4)
            .map((slug) => catalogBySlug.get(slug)!)
            .filter(Boolean);

    return NextResponse.json({ reply: cleanReply, products: matchedProducts });
  } catch (err) {
    console.error("[Chat API]", err);
    return NextResponse.json({ error: "Chat unavailable" }, { status: 500 });
  }
}
