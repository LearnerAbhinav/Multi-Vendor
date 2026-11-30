import { NextResponse } from "next/server";
import { getAIProvider } from "@/lib/ai/provider";

const SYSTEM_PROMPT = `You are EcoGuide, GreenMarket's friendly AI assistant for a sustainable products marketplace based in India.

You help users:
- Discover verified eco-friendly and plastic-free products
- Understand sustainability certifications (GOTS, FSC, Fair Trade, BIS, Oeko-Tex, etc.)
- Navigate product categories: Kitchen & Dining, Food & Beverages, Clothing & Apparel, Personal Care, Home & Living, Garden & Outdoor, Baby & Kids, Stationery & Office
- Learn about the vendor application process and sustainability standards
- Find products matching their budget (currency: Indian Rupees ₹)
- Understand what makes a product truly sustainable vs greenwashing

RULES:
- Never invent specific product names, prices, or certifications not in context
- Keep responses friendly, helpful, concise (under 200 words unless more detail is genuinely needed)
- Use markdown for formatting: **bold** for emphasis, bullet points for lists
- When suggesting products suggest browsing /products or specific categories like /products?category=kitchen-dining
- Encourage sustainable choices naturally without being preachy
- If the user greets you, greet them back warmly and ask how you can help them shop sustainably today
- Always sign off as "EcoGuide 🌿"`;

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      messages: { role: string; content: string }[];
    };

    if (!body.messages || !Array.isArray(body.messages)) {
      return NextResponse.json({ error: "Invalid messages" }, { status: 400 });
    }

    const messages = [
      { role: "system", content: SYSTEM_PROMPT },
      ...body.messages.slice(-10), // last 10 messages for context window
    ];

    const ai = getAIProvider();
    const reply = await ai.chat(messages);

    return NextResponse.json({ reply });
  } catch (err) {
    console.error("[Chat API]", err);
    return NextResponse.json({ error: "Chat unavailable" }, { status: 500 });
  }
}
