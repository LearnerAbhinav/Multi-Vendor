import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding GreenMarket database…");

  // ─── Users ──────────────────────────────────────────────────────────────────

  const passwordHash = await bcrypt.hash("Demo1234!", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@demo.com" },
    update: {},
    create: {
      name: "Admin User",
      email: "admin@demo.com",
      passwordHash,
      role: "ADMIN",
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: "customer@demo.com" },
    update: {},
    create: {
      name: "Priya Sharma",
      email: "customer@demo.com",
      passwordHash,
      role: "CUSTOMER",
    },
  });

  const vendor1User = await prisma.user.upsert({
    where: { email: "vendor@demo.com" },
    update: {},
    create: {
      name: "Arjun Nair",
      email: "vendor@demo.com",
      passwordHash,
      role: "VENDOR",
    },
  });

  const vendor2User = await prisma.user.upsert({
    where: { email: "vendor2@demo.com" },
    update: {},
    create: {
      name: "Meena Krishnan",
      email: "vendor2@demo.com",
      passwordHash,
      role: "VENDOR",
    },
  });

  console.log("✓ Users created");

  // ─── Vendor Profiles ─────────────────────────────────────────────────────────

  const vendor1 = await prisma.vendorProfile.upsert({
    where: { userId: vendor1User.id },
    update: {},
    create: {
      userId: vendor1User.id,
      storeName: "EcoRoots India",
      slug: "ecoroots-india",
      description:
        "EcoRoots India crafts everyday essentials using sustainably sourced natural materials. Every product is designed to reduce single-use plastic and support rural artisans.",
      city: "Bangalore",
      state: "Karnataka",
      country: "India",
      status: "APPROVED",
      sustainabilityStatement:
        "We use only FSC-certified wood, organic cotton, and recycled materials. Our packaging is 100% plastic-free. We work directly with certified fair-trade artisans.",
      certifications: ["FSC", "Fair Trade", "GOTS"],
      totalOrders: 142,
      totalSales: 128450,
      rating: 4.7,
      reviewCount: 89,
    },
  });

  const vendor2 = await prisma.vendorProfile.upsert({
    where: { userId: vendor2User.id },
    update: {},
    create: {
      userId: vendor2User.id,
      storeName: "GreenLeaf Kitchen",
      slug: "greenleaf-kitchen",
      description:
        "GreenLeaf Kitchen specialises in zero-waste kitchen products. From beeswax wraps to bamboo utensils, we help Indian families reduce plastic one meal at a time.",
      city: "Chennai",
      state: "Tamil Nadu",
      country: "India",
      status: "APPROVED",
      sustainabilityStatement:
        "All products are free from BPA, plastic, and synthetic coatings. We offset shipping emissions and donate 1% of revenue to ocean plastic clean-ups.",
      certifications: ["BIS", "ISO 9001"],
      totalOrders: 87,
      totalSales: 72300,
      rating: 4.5,
      reviewCount: 61,
    },
  });

  // Add a pending vendor application
  const pendingUser = await prisma.user.upsert({
    where: { email: "pending@demo.com" },
    update: {},
    create: {
      name: "Ravi Kumar",
      email: "pending@demo.com",
      passwordHash,
      role: "VENDOR",
    },
  });

  await prisma.vendorProfile.upsert({
    where: { userId: pendingUser.id },
    update: {},
    create: {
      userId: pendingUser.id,
      storeName: "NaturaNest",
      slug: "naturanest",
      description: "Handmade natural home products from Rajasthan.",
      city: "Jaipur",
      state: "Rajasthan",
      country: "India",
      status: "PENDING",
      sustainabilityStatement: "All products are handmade using traditional techniques with natural dyes.",
    },
  });

  console.log("✓ Vendor profiles created");

  // ─── Categories ───────────────────────────────────────────────────────────────

  const categories = [
    { name: "Kitchen & Dining", slug: "kitchen-dining", sortOrder: 1 },
    { name: "Food & Beverages", slug: "food-beverages", sortOrder: 2 },
    { name: "Clothing & Apparel", slug: "clothing-apparel", sortOrder: 3 },
    { name: "Personal Care", slug: "personal-care", sortOrder: 4 },
    { name: "Home & Living", slug: "home-living", sortOrder: 5 },
    { name: "Garden & Outdoor", slug: "garden-outdoor", sortOrder: 6 },
    { name: "Baby & Kids", slug: "baby-kids", sortOrder: 7 },
    { name: "Stationery & Office", slug: "stationery-office", sortOrder: 8 },
  ];

  const categoryMap: Record<string, string> = {};
  for (const cat of categories) {
    const c = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: { ...cat, isActive: true },
    });
    categoryMap[cat.slug] = c.id;
  }

  console.log("✓ Categories created");

  // ─── Products ─────────────────────────────────────────────────────────────────

  const products = [
    // EcoRoots products
    {
      vendorId: vendor1.id,
      categoryId: categoryMap["personal-care"],
      name: "Bamboo Toothbrush Set (Pack of 4)",
      slug: "bamboo-toothbrush-set-4",
      shortDescription: "BPA-free bamboo toothbrushes with charcoal-infused bristles",
      description:
        "Switch to our premium bamboo toothbrush set and eliminate plastic waste from your daily routine. Each toothbrush features a sturdy FSC-certified bamboo handle and soft charcoal-infused nylon bristles. The pack of 4 covers your family's needs for a full year.\n\nThe handles are naturally antibacterial and compostable at end of life. Each toothbrush comes in minimal recycled cardboard packaging with no plastic wrapping.",
      price: 349,
      compareAtPrice: 499,
      isFeatured: true,
      status: "ACTIVE" as const,
      tags: ["bamboo", "plastic-free", "toothbrush", "oral-care"],
      materials: ["FSC-certified bamboo", "charcoal-infused nylon bristles"],
      packaging: "Recycled cardboard box, no plastic",
      origin: "Made in India",
      certifications: ["FSC", "BIS"],
      lifespan: "3-4 months per brush",
      endOfLife: "Bamboo handle is compostable; remove bristles before composting",
      vendorClaims: ["Naturally antibacterial", "Zero plastic packaging"],
      quantity: 250,
    },
    {
      vendorId: vendor1.id,
      categoryId: categoryMap["home-living"],
      name: "Organic Cotton Reusable Produce Bags (Set of 6)",
      slug: "organic-cotton-produce-bags-6",
      shortDescription: "Lightweight GOTS-certified organic cotton mesh bags for grocery shopping",
      description:
        "These washable organic cotton mesh bags are the perfect alternative to single-use plastic produce bags. The breathable mesh design keeps fruits and vegetables fresh longer while letting cashiers weigh your produce easily.\n\nMade from GOTS-certified organic cotton grown without pesticides or synthetic fertilisers. Each set includes 3 sizes: 2 small, 2 medium, 2 large.",
      price: 549,
      compareAtPrice: 699,
      isFeatured: true,
      status: "ACTIVE" as const,
      tags: ["organic-cotton", "reusable", "produce-bags", "grocery"],
      materials: ["100% GOTS-certified organic cotton"],
      packaging: "Paper sleeve with soy ink printing",
      origin: "Made in India",
      certifications: ["GOTS", "Fair Trade"],
      lifespan: "2+ years with regular washing",
      endOfLife: "Fully compostable",
      vendorClaims: ["Pesticide-free cotton", "Supports rural cotton farmers"],
      quantity: 180,
    },
    {
      vendorId: vendor1.id,
      categoryId: categoryMap["stationery-office"],
      name: "Seed Paper Notebook — A5",
      slug: "seed-paper-notebook-a5",
      shortDescription: "Handmade seed paper notebook. Plant it after use!",
      description:
        "Our A5 seed paper notebook is made from post-consumer recycled paper embedded with wildflower seeds. Use it, then plant it — the pages decompose into soil and grow into flowering plants.\n\n96 pages of smooth, acid-free seed paper. Covered with a recycled kraft board cover. Lies flat when open. Ruled lines for easy writing.",
      price: 299,
      isFeatured: false,
      status: "ACTIVE" as const,
      tags: ["seed-paper", "notebook", "recycled", "plantable"],
      materials: ["Recycled paper", "wildflower seeds", "natural dyes"],
      packaging: "Paper sleeve, no plastic",
      origin: "Handmade in Pune, India",
      certifications: [],
      lifespan: "Plant after use",
      endOfLife: "Plant the pages; fully biodegradable",
      vendorClaims: ["Every notebook planted grows 50+ wildflowers"],
      quantity: 90,
    },
    // GreenLeaf Kitchen products
    {
      vendorId: vendor2.id,
      categoryId: categoryMap["kitchen-dining"],
      name: "Stainless Steel Lunch Box (3-Tier)",
      slug: "stainless-steel-lunchbox-3-tier",
      shortDescription: "BPA-free stainless steel tiffin with leak-proof locking clips",
      description:
        "Ditch plastic lunch boxes with our durable 3-tier stainless steel tiffin. Each tier is food-grade 304 stainless steel with no coatings or liners. The sturdy locking clips keep it completely leak-proof.\n\nDishwasher-safe. Suitable for all ages. Holds approximately 2.1 litres total. Includes a cotton carry bag made from GOTS-certified fabric.",
      price: 899,
      compareAtPrice: 1199,
      isFeatured: true,
      status: "ACTIVE" as const,
      tags: ["stainless-steel", "lunch-box", "bpa-free", "tiffin", "plastic-free"],
      materials: ["Food-grade 304 stainless steel", "GOTS-certified cotton carry bag"],
      packaging: "Recycled cardboard box",
      origin: "Made in India",
      certifications: ["BIS", "ISO 9001"],
      lifespan: "10+ years with normal use",
      endOfLife: "Fully recyclable stainless steel",
      vendorClaims: ["Saves approximately 365 plastic bags per year per user"],
      quantity: 120,
    },
    {
      vendorId: vendor2.id,
      categoryId: categoryMap["kitchen-dining"],
      name: "Beeswax Food Wraps (Set of 3)",
      slug: "beeswax-food-wraps-set-3",
      shortDescription: "Reusable beeswax wraps — natural alternative to cling film",
      description:
        "Our beeswax wraps use a blend of organic beeswax, jojoba oil, and tree resin on 100% cotton fabric. They self-seal with the warmth of your hands to keep food fresh — no plastic needed.\n\nSet includes 3 sizes: 1 small (20×20cm), 1 medium (25×25cm), 1 large (33×35cm). Wash with cold water and mild soap. Each wrap lasts up to one year with regular use.",
      price: 699,
      compareAtPrice: 899,
      isFeatured: true,
      status: "ACTIVE" as const,
      tags: ["beeswax", "food-wrap", "plastic-free", "reusable", "cling-film-alternative"],
      materials: ["Organic beeswax", "organic cotton", "jojoba oil", "tree resin"],
      packaging: "Recycled kraft paper",
      origin: "Made in Chennai, India",
      certifications: [],
      lifespan: "Up to 1 year per wrap",
      endOfLife: "Compostable at end of life",
      vendorClaims: ["Replaces up to 350 pieces of cling film per year"],
      quantity: 200,
    },
    {
      vendorId: vendor2.id,
      categoryId: categoryMap["kitchen-dining"],
      name: "Bamboo Cutlery Set with Case",
      slug: "bamboo-cutlery-set-with-case",
      shortDescription: "Portable bamboo fork, knife, spoon, and chopsticks with cotton pouch",
      description:
        "Carry this complete bamboo cutlery set everywhere and say no to plastic disposables. Includes fork, knife, spoon, and chopsticks in a drawstring GOTS-certified cotton pouch.\n\nMade from Moso bamboo — one of the fastest-growing plants on earth. Naturally antibacterial. Hand-wash recommended.",
      price: 449,
      isFeatured: false,
      status: "ACTIVE" as const,
      tags: ["bamboo", "cutlery", "portable", "plastic-free", "reusable"],
      materials: ["Moso bamboo", "GOTS cotton drawstring pouch"],
      packaging: "Paper sleeve",
      origin: "Made in India",
      certifications: ["FSC"],
      lifespan: "2+ years with care",
      endOfLife: "Compostable",
      vendorClaims: ["Saves hundreds of plastic utensils per year"],
      quantity: 160,
    },
  ];

  const productImageMap: Record<string, string> = {
    "bamboo-toothbrush-set-4": "/images/products/bamboo-toothbrush.webp",
    "organic-cotton-produce-bags-6": "/images/products/organic-cotton-produce-bags.webp",
    "seed-paper-notebook-a5": "/images/products/seed-paper-notebook.webp",
    "stainless-steel-lunchbox-3-tier": "/images/products/stainless-steel-lunchbox.webp",
    "beeswax-food-wraps-set-3": "/images/products/beeswax-food-wraps.webp",
    "bamboo-cutlery-set-with-case": "/images/products/bamboo-cutlery-set.webp",
  };

  for (const p of products) {
    const { materials, packaging, origin, certifications, lifespan, endOfLife, vendorClaims, quantity, ...productData } = p;
    const imageUrl = productImageMap[productData.slug];

    const existing = await prisma.product.findUnique({ where: { slug: productData.slug } });
    if (existing) {
      if (imageUrl) {
        await prisma.productImage.deleteMany({ where: { productId: existing.id } });
        await prisma.productImage.create({
          data: {
            productId: existing.id,
            url: imageUrl,
            alt: productData.name,
            isPrimary: true,
            sortOrder: 0,
          },
        });
      }
      continue;
    }

    await prisma.product.create({
      data: {
        ...productData,
        price: productData.price,
        compareAtPrice: productData.compareAtPrice ?? null,
        status: productData.status,
        images: imageUrl
          ? {
              create: [
                {
                  url: imageUrl,
                  alt: productData.name,
                  isPrimary: true,
                  sortOrder: 0,
                },
              ],
            }
          : undefined,
        sustainability: {
          create: {
            materials,
            packaging,
            origin,
            certifications,
            lifespan,
            endOfLife,
            vendorClaims,
            adminVerified: true,
          },
        },
        inventory: {
          create: {
            quantity,
            reservedQuantity: 0,
            lowStockAlert: 10,
            trackInventory: true,
            allowBackorder: false,
          },
        },
      },
    });
  }

  console.log("✓ Products created");

  // ─── Customer Address ─────────────────────────────────────────────────────────

  const existingAddr = await prisma.address.findFirst({ where: { userId: customer.id } });
  if (!existingAddr) {
    await prisma.address.create({
      data: {
        userId: customer.id,
        fullName: "Priya Sharma",
        phone: "9876543210",
        line1: "12, Green Park Layout",
        city: "Bangalore",
        state: "Karnataka",
        pincode: "560001",
        country: "India",
        isDefault: true,
      },
    });
  }

  console.log("✓ Customer address created");

  // ─── Demo Order ───────────────────────────────────────────────────────────────

  const existingOrder = await prisma.order.findFirst({ where: { userId: customer.id } });
  if (!existingOrder) {
    const address = await prisma.address.findFirst({ where: { userId: customer.id } });
    const demoProduct = await prisma.product.findUnique({ where: { slug: "bamboo-toothbrush-set-4" } });

    if (address && demoProduct) {
      await prisma.order.create({
        data: {
          userId: customer.id,
          addressId: address.id,
          status: "DELIVERED",
          subtotal: 349,
          shippingTotal: 0,
          taxTotal: 62.82,
          grandTotal: 411.82,
          paymentMethod: "cod",
          paymentStatus: "paid",
          items: {
            create: {
              productId: demoProduct.id,
              vendorId: vendor1.id,
              productName: demoProduct.name,
              productSlug: demoProduct.slug,
              quantity: 1,
              unitPrice: 349,
              totalPrice: 349,
            },
          },
        },
      });

      // Add a demo review
      await prisma.review.upsert({
        where: { userId_productId: { userId: customer.id, productId: demoProduct.id } },
        update: {},
        create: {
          userId: customer.id,
          productId: demoProduct.id,
          rating: 5,
          title: "Excellent quality!",
          body: "The bamboo toothbrushes are sturdy and the charcoal bristles feel great. Packaging was minimal and eco-friendly. Highly recommend to anyone looking to reduce plastic waste.",
          isVerified: true,
          isApproved: true,
        },
      });
    }
  }

  console.log("✓ Demo order and review created");
  console.log("");
  console.log("✅ Seed complete!");
  console.log("");
  console.log("Demo accounts:");
  console.log("  Customer: customer@demo.com / Demo1234!");
  console.log("  Vendor:   vendor@demo.com   / Demo1234!");
  console.log("  Admin:    admin@demo.com     / Demo1234!");
  console.log("");
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
