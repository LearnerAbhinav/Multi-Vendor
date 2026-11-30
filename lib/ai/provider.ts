/**
 * AI Provider interface for GreenMarket
 *
 * All AI calls are server-side only. API keys are never sent to the browser.
 * AI output is validated before use, and AI must never invent products,
 * certifications, or environmental claims.
 */

export interface SearchFilters {
  query?: string;
  categorySlug?: string;
  minPrice?: number;
  maxPrice?: number;
  materials?: string[];
  certifications?: string[];
  origin?: string;
  sortBy?: "price_asc" | "price_desc" | "rating" | "newest";
}

export interface ParsedSearchResult {
  filters: SearchFilters;
  explanation: string; // human-readable explanation of what was understood
}

export interface DescriptionResult {
  description: string;
  flags: string[]; // missing or unverifiable details flagged for vendor review
  aiGenerated: true;
}

export interface AIProvider {
  parseSearchQuery(query: string): Promise<ParsedSearchResult>;
  generateProductDescription(facts: {
    productName: string;
    category: string;
    materials: string[];
    packaging?: string;
    origin?: string;
    certifications: string[];
    keyFeatures: string;
    targetUse?: string;
  }): Promise<DescriptionResult>;
  chat(messages: { role: string; content: string }[]): Promise<string>;
}

// ─── Mock Provider ────────────────────────────────────────────────────────────

class MockAIProvider implements AIProvider {
  async parseSearchQuery(query: string): Promise<ParsedSearchResult> {
    const lower = query.toLowerCase();
    const filters: SearchFilters = {};

    // Simple keyword extraction for mock
    const priceMatch = lower.match(/under\s+[₹rs\s]*([\d,]+)/i);
    if (priceMatch) {
      filters.maxPrice = parseFloat(priceMatch[1].replace(/,/g, ""));
    }

    const priceAboveMatch = lower.match(/above\s+[₹rs\s]*([\d,]+)/i);
    if (priceAboveMatch) {
      filters.minPrice = parseFloat(priceAboveMatch[1].replace(/,/g, ""));
    }

    // Category hints
    const categoryMap: Record<string, string> = {
      "kitchen": "kitchen-dining",
      "food": "food-beverages",
      "clothing": "clothing-apparel",
      "personal care": "personal-care",
      "home": "home-living",
      "garden": "garden-outdoor",
      "beauty": "personal-care",
      "baby": "baby-kids",
      "stationery": "stationery-office",
    };
    for (const [keyword, slug] of Object.entries(categoryMap)) {
      if (lower.includes(keyword)) {
        filters.categorySlug = slug;
        break;
      }
    }

    // Material hints
    const materialKeywords = [
      "bamboo", "cotton", "organic", "recycled", "plastic-free",
      "wood", "glass", "ceramic", "jute", "linen",
    ];
    filters.materials = materialKeywords.filter((m) => lower.includes(m));

    // Sort hints
    if (lower.includes("cheapest") || lower.includes("lowest price")) {
      filters.sortBy = "price_asc";
    } else if (lower.includes("expensive") || lower.includes("premium")) {
      filters.sortBy = "price_desc";
    } else if (lower.includes("new") || lower.includes("latest")) {
      filters.sortBy = "newest";
    } else if (lower.includes("best rated") || lower.includes("top rated")) {
      filters.sortBy = "rating";
    }

    // General search query (strip price/sort hints)
    filters.query = query
      .replace(/under\s+[₹rs\s]*[\d,]+/gi, "")
      .replace(/above\s+[₹rs\s]*[\d,]+/gi, "")
      .replace(/cheapest|lowest price|most expensive|best rated|top rated|newest|latest/gi, "")
      .trim();

    return {
      filters,
      explanation: `[MOCK AI] Interpreted your search as: ${JSON.stringify(filters)}. In production, connect an LLM provider for smarter parsing.`,
    };
  }

  async generateProductDescription(facts: {
    productName: string;
    category: string;
    materials: string[];
    packaging?: string;
    origin?: string;
    certifications: string[];
    keyFeatures: string;
    targetUse?: string;
  }): Promise<DescriptionResult> {
    const flags: string[] = [];

    if (!facts.materials.length) flags.push("No materials specified — add materials to strengthen sustainability claims.");
    if (!facts.packaging) flags.push("Packaging information not provided.");
    if (!facts.origin) flags.push("Product origin/manufacturing location not specified.");
    if (!facts.certifications.length) flags.push("No certifications listed. Only add certifications you can verify.");

    const materialsText = facts.materials.length
      ? `Made from ${facts.materials.join(", ")}`
      : "";
    const packagingText = facts.packaging ? `Packaged using ${facts.packaging}.` : "";
    const originText = facts.origin ? `Produced in ${facts.origin}.` : "";
    const certText = facts.certifications.length
      ? `Certifications held: ${facts.certifications.join(", ")}.`
      : "";

    const description = [
      `Introducing the ${facts.productName} — a thoughtfully designed product in the ${facts.category} category.`,
      "",
      facts.keyFeatures,
      "",
      [materialsText, packagingText, originText].filter(Boolean).join(" "),
      certText,
      facts.targetUse ? `Ideal for ${facts.targetUse}.` : "",
      "",
      "⚠️ Note: This is a mock AI-generated draft. Review and edit before publishing. Remove any claims you cannot verify.",
    ]
      .filter((line) => line !== undefined)
      .join("\n");

    return {
      description: description.trim(),
      flags,
      aiGenerated: true,
    };
  }

  async chat(messages: { role: string; content: string }[]): Promise<string> {
    const lastMsg = messages[messages.length - 1]?.content.toLowerCase() || "";
    if (lastMsg.includes("gift") || lastMsg.includes("500") || lastMsg.includes("budget")) {
      return "Looking for thoughtful sustainable gifts under ₹500? I recommend the **[Bamboo Toothbrush Set (Pack of 4)](/products/bamboo-toothbrush-set-4)** (₹349) and **[Bamboo Cutlery Set with Case](/products/bamboo-cutlery-set-with-case)** (₹449) — both plastic-free and shipped in 100% recycled packaging!";
    }
    if (lastMsg.includes("gots") || lastMsg.includes("certification")) {
      return "**GOTS (Global Organic Textile Standard)** is the gold standard for organic fibers. It certifies that textiles are made from at least 95% certified organic fibers, processed without harmful dyes or toxic chemicals, and manufactured under fair labor conditions. Check out our **[Organic Cotton Produce Bags](/products/organic-cotton-produce-bags-6)** which are 100% GOTS-certified!";
    }
    if (lastMsg.includes("vendor") || lastMsg.includes("seller") || lastMsg.includes("sell")) {
      return "Are you an ethical maker or eco-friendly brand? You can apply to become a verified seller on GreenMarket! Visit **[Apply as Vendor](/vendor/apply)** and read our **[Sustainability Guidelines](/vendor/guidelines)** to get started.";
    }
    return "Hello! I'm EcoGuide, your GreenMarket sustainability assistant. I can help you discover verified plastic-free products, explain eco-certifications (GOTS, FSC, Fair Trade), or guide you through shopping on GreenMarket. How can I help you today?";
  }
}

// ─── OpenAI Provider ─────────────────────────────────────────────────────────

class OpenAIProvider implements AIProvider {
  private model: string;
  private apiKey: string;

  constructor(apiKey: string, model = "gpt-4o-mini") {
    this.apiKey = apiKey;
    this.model = model;
  }

  private async callOpenAI(messages: { role: string; content: string }[]): Promise<string> {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        messages,
        temperature: 0.3,
        max_tokens: 800,
      }),
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) {
      throw new Error(`OpenAI API error: ${res.status} ${res.statusText}`);
    }

    const data = await res.json() as { choices: { message: { content: string } }[] };
    return data.choices[0]?.message?.content ?? "";
  }

  async parseSearchQuery(query: string): Promise<ParsedSearchResult> {
    const systemPrompt = `You are a product search filter extractor for GreenMarket, a sustainable products marketplace.
Extract structured search filters from the user's natural language query.
Return ONLY valid JSON with this shape:
{
  "filters": {
    "query": "cleaned search terms",
    "categorySlug": "one of: kitchen-dining|food-beverages|clothing-apparel|personal-care|home-living|garden-outdoor|baby-kids|stationery-office|null",
    "minPrice": number_or_null,
    "maxPrice": number_or_null,
    "materials": ["array", "of", "materials"],
    "certifications": ["array", "of", "certs"],
    "origin": "string_or_null",
    "sortBy": "price_asc|price_desc|rating|newest|null"
  },
  "explanation": "one sentence human-readable explanation"
}
Currency is Indian Rupees (INR). Do not invent products or make environmental claims.`;

    try {
      const raw = await this.callOpenAI([
        { role: "system", content: systemPrompt },
        { role: "user", content: query },
      ]);

      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error("No JSON in response");

      const parsed = JSON.parse(jsonMatch[0]) as { filters: SearchFilters; explanation: string };
      return { filters: parsed.filters, explanation: parsed.explanation };
    } catch {
      // Fall back to mock on error
      return new MockAIProvider().parseSearchQuery(query);
    }
  }

  async generateProductDescription(facts: Parameters<AIProvider["generateProductDescription"]>[0]): Promise<DescriptionResult> {
    const systemPrompt = `You are a product description writer for GreenMarket, a sustainable products marketplace.
Write a compelling product description based ONLY on the vendor-supplied facts below.
RULES:
- Do NOT invent certifications, environmental claims, or facts not provided.
- Do NOT claim the product is "eco-friendly", "carbon-neutral", or "sustainable" unless the vendor provided supporting details.
- Keep the tone helpful and factual.
- Length: 150-250 words.
- Return JSON: { "description": "...", "flags": ["list of missing or unverifiable details"] }`;

    try {
      const raw = await this.callOpenAI([
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: JSON.stringify(facts),
        },
      ]);

      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error("No JSON in response");

      const parsed = JSON.parse(jsonMatch[0]) as { description: string; flags: string[] };
      if (!parsed.description || typeof parsed.description !== "string") {
        throw new Error("Invalid description format");
      }

      return { ...parsed, aiGenerated: true };
    } catch {
      return new MockAIProvider().generateProductDescription(facts);
    }
  }

  async chat(messages: { role: string; content: string }[]): Promise<string> {
    try {
      return await this.callOpenAI(messages);
    } catch {
      return new MockAIProvider().chat(messages);
    }
  }
}

// ─── Gemini Provider ──────────────────────────────────────────────────────────

class GeminiProvider implements AIProvider {
  private model: string;
  private apiKey: string;

  constructor(apiKey: string, model = "gemini-1.5-flash") {
    this.apiKey = apiKey;
    this.model = model;
  }

  private async callGemini(prompt: string): Promise<string> {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${this.apiKey}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.3, maxOutputTokens: 800 },
      }),
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) throw new Error(`Gemini API error: ${res.status}`);
    const data = await res.json() as {
      candidates: { content: { parts: { text: string }[] } }[];
    };
    return data.candidates[0]?.content?.parts[0]?.text ?? "";
  }

  async parseSearchQuery(query: string): Promise<ParsedSearchResult> {
    const prompt = `You are a product search filter extractor for GreenMarket (Indian sustainable products marketplace).
Extract search filters from: "${query}"
Currency: INR. Categories: kitchen-dining, food-beverages, clothing-apparel, personal-care, home-living, garden-outdoor, baby-kids, stationery-office.
Return ONLY JSON: { "filters": { "query":"...", "categorySlug":"...", "minPrice":null, "maxPrice":null, "materials":[], "certifications":[], "origin":null, "sortBy":null }, "explanation":"..." }`;
    try {
      const raw = await this.callGemini(prompt);
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error("No JSON");
      const parsed = JSON.parse(jsonMatch[0]) as { filters: SearchFilters; explanation: string };
      return { filters: parsed.filters, explanation: parsed.explanation };
    } catch {
      return new MockAIProvider().parseSearchQuery(query);
    }
  }

  async generateProductDescription(facts: Parameters<AIProvider["generateProductDescription"]>[0]): Promise<DescriptionResult> {
    const prompt = `Write a product description for GreenMarket based ONLY on these facts. Do NOT invent certifications or claims. Return JSON { "description":"...", "flags":[] }.
Facts: ${JSON.stringify(facts)}`;
    try {
      const raw = await this.callGemini(prompt);
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error("No JSON");
      const parsed = JSON.parse(jsonMatch[0]) as { description: string; flags: string[] };
      if (!parsed.description) throw new Error("Invalid format");
      return { ...parsed, aiGenerated: true };
    } catch {
      return new MockAIProvider().generateProductDescription(facts);
    }
  }

  async chat(messages: { role: string; content: string }[]): Promise<string> {
    try {
      // Build a single prompt from messages for Gemini's prompt-based API
      const prompt = messages
        .map((m) => `${m.role === "user" ? "User" : m.role === "system" ? "System" : "Assistant"}: ${m.content}`)
        .join("\n\n") + "\n\nAssistant:";
      return await this.callGemini(prompt);
    } catch {
      return new MockAIProvider().chat(messages);
    }
  }
}

// ─── Groq Provider (Free & Fast via Llama 3.3) ─────────────────────────────────

class GroqProvider implements AIProvider {
  private model: string;
  private apiKey: string;

  constructor(apiKey: string, model = "openai/gpt-oss-120b") {
    this.apiKey = apiKey;
    this.model = model;
  }

  private async callGroq(
    messages: { role: string; content: string }[],
    jsonMode = true
  ): Promise<string> {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        messages,
        temperature: 0.2,
        max_tokens: 800,
        ...(jsonMode ? { response_format: { type: "json_object" } } : {}),
      }),
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      throw new Error(`Groq API error (${res.status}): ${errBody || res.statusText}`);
    }

    const data = (await res.json()) as {
      choices: { message: { content: string } }[];
    };
    return data.choices[0]?.message?.content ?? "";
  }

  async parseSearchQuery(query: string): Promise<ParsedSearchResult> {
    const systemPrompt = `You are a product search filter extractor for GreenMarket, an Indian sustainable e-commerce marketplace.
Extract structured search filters from the user's natural language query.
Return ONLY valid JSON with this exact shape:
{
  "filters": {
    "query": "cleaned keyword search string",
    "categorySlug": "one of: kitchen-dining|food-beverages|clothing-apparel|personal-care|home-living|garden-outdoor|baby-kids|stationery-office|null",
    "minPrice": number_or_null,
    "maxPrice": number_or_null,
    "materials": ["array", "of", "materials"],
    "certifications": ["array", "of", "certifications"],
    "origin": "string_or_null",
    "sortBy": "price_asc|price_desc|rating|newest|null"
  },
  "explanation": "Friendly, concise one-sentence explanation of what was understood"
}
Currency is Indian Rupees (INR). Do not hallucinate or invent products.`;

    try {
      const raw = await this.callGroq([
        { role: "system", content: systemPrompt },
        { role: "user", content: query },
      ]);

      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error("No JSON in response");

      const parsed = JSON.parse(jsonMatch[0]) as {
        filters: SearchFilters;
        explanation: string;
      };
      return {
        filters: parsed.filters,
        explanation: `[Groq AI • ${this.model}] ${parsed.explanation}`,
      };
    } catch (err) {
      console.warn("[Groq AI] parseSearchQuery error, falling back to mock:", (err as Error).message);
      return new MockAIProvider().parseSearchQuery(query);
    }
  }

  async generateProductDescription(
    facts: Parameters<AIProvider["generateProductDescription"]>[0]
  ): Promise<DescriptionResult> {
    const systemPrompt = `You are an expert sustainable commerce copywriter for GreenMarket.
Write a compelling, professional, and truthful product description based ONLY on the vendor-provided facts below.
STRICT RULES:
1. Ground every claim strictly in the facts provided. Never invent certifications or make false green claims.
2. Flag any missing details (e.g. missing materials, missing packaging specs).
3. Return ONLY valid JSON:
{
  "description": "Engaging, factual 150-250 word description",
  "flags": ["List of missing or unverifiable details flagged for vendor review"]
}`;

    try {
      const raw = await this.callGroq([
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: JSON.stringify(facts),
        },
      ]);

      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error("No JSON in response");

      const parsed = JSON.parse(jsonMatch[0]) as {
        description: string;
        flags: string[];
      };
      if (!parsed.description || typeof parsed.description !== "string") {
        throw new Error("Invalid description format");
      }

      return {
        description: parsed.description,
        flags: parsed.flags || [],
        aiGenerated: true,
      };
    } catch (err) {
      console.warn("[Groq AI] generateProductDescription error, falling back to mock:", (err as Error).message);
      return new MockAIProvider().generateProductDescription(facts);
    }
  }

  async chat(messages: { role: string; content: string }[]): Promise<string> {
    try {
      const raw = await this.callGroq(messages, false); // false = plain text, no JSON mode
      return raw.trim();
    } catch (err) {
      console.warn("[Groq AI] chat error, falling back to mock:", (err as Error).message);
      return new MockAIProvider().chat(messages);
    }
  }
}

// ─── Factory ──────────────────────────────────────────────────────────────────

let _aiProvider: AIProvider | null = null;

export function getAIProvider(): AIProvider {
  if (_aiProvider) return _aiProvider;

  const provider = (process.env.AI_PROVIDER ?? "groq").toLowerCase();

  if (provider === "groq" || (!process.env.AI_PROVIDER && process.env.GROQ_API_KEY)) {
    const key = process.env.GROQ_API_KEY;
    if (!key) {
      console.warn("[AI] AI_PROVIDER is set to 'groq' but GROQ_API_KEY is not configured. Falling back to mock provider until you add your free Groq API key.");
      _aiProvider = new MockAIProvider();
    } else {
      _aiProvider = new GroqProvider(key, process.env.GROQ_MODEL ?? "openai/gpt-oss-120b");
    }
  } else if (provider === "openai") {
    const key = process.env.OPENAI_API_KEY;
    if (!key) {
      console.warn("[AI] OPENAI_API_KEY not set, falling back to mock provider");
      _aiProvider = new MockAIProvider();
    } else {
      _aiProvider = new OpenAIProvider(key, process.env.OPENAI_MODEL);
    }
  } else if (provider === "gemini") {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      console.warn("[AI] GEMINI_API_KEY not set, falling back to mock provider");
      _aiProvider = new MockAIProvider();
    } else {
      _aiProvider = new GeminiProvider(key, process.env.GEMINI_MODEL);
    }
  } else {
    _aiProvider = new MockAIProvider();
  }

  return _aiProvider;
}
