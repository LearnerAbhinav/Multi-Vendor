import React from "react";
import {
  UtensilsCrossed,
  Apple,
  Shirt,
  Sparkles,
  Home,
  Sprout,
  Baby,
  BookOpen,
  LucideIcon,
  Tag,
} from "lucide-react";

export interface CategoryVisual {
  icon: LucideIcon;
  bgColor: string;
  textColor: string;
  borderColor: string;
  accentBadge: string;
  subtitle: string;
}

export const CATEGORY_VISUALS: Record<string, CategoryVisual> = {
  "kitchen-dining": {
    icon: UtensilsCrossed,
    bgColor: "bg-white group-hover:bg-[#F4EFE6]",
    textColor: "text-[#2D5A3D]",
    borderColor: "border-stone-200 group-hover:border-stone-400",
    accentBadge: "Zero-Waste Dining",
    subtitle: "Steel tiffins, beeswax wraps & bamboo cutlery",
  },
  "food-beverages": {
    icon: Apple,
    bgColor: "bg-white group-hover:bg-[#F4EFE6]",
    textColor: "text-[#2D5A3D]",
    borderColor: "border-stone-200 group-hover:border-stone-400",
    accentBadge: "Organic Pantry",
    subtitle: "Single-origin teas & fair-trade staples",
  },
  "clothing-apparel": {
    icon: Shirt,
    bgColor: "bg-white group-hover:bg-[#F4EFE6]",
    textColor: "text-[#2D5A3D]",
    borderColor: "border-stone-200 group-hover:border-stone-400",
    accentBadge: "GOTS Certified",
    subtitle: "Organic cotton & natural indigo weaves",
  },
  "personal-care": {
    icon: Sparkles,
    bgColor: "bg-white group-hover:bg-[#F4EFE6]",
    textColor: "text-[#2D5A3D]",
    borderColor: "border-stone-200 group-hover:border-stone-400",
    accentBadge: "Plastic-Free Care",
    subtitle: "Bamboo toothbrushes & cold-processed soaps",
  },
  "home-living": {
    icon: Home,
    bgColor: "bg-white group-hover:bg-[#F4EFE6]",
    textColor: "text-[#2D5A3D]",
    borderColor: "border-stone-200 group-hover:border-stone-400",
    accentBadge: "Circular Home",
    subtitle: "Handwoven jute & organic produce bags",
  },
  "garden-outdoor": {
    icon: Sprout,
    bgColor: "bg-white group-hover:bg-[#F4EFE6]",
    textColor: "text-[#2D5A3D]",
    borderColor: "border-stone-200 group-hover:border-stone-400",
    accentBadge: "Biodegradable",
    subtitle: "Heirloom seeds & coco-coir planters",
  },
  "baby-kids": {
    icon: Baby,
    bgColor: "bg-white group-hover:bg-[#F4EFE6]",
    textColor: "text-[#2D5A3D]",
    borderColor: "border-stone-200 group-hover:border-stone-400",
    accentBadge: "Toxin-Free Baby",
    subtitle: "Unbleached muslin wraps & neem wood toys",
  },
  "stationery-office": {
    icon: BookOpen,
    bgColor: "bg-white group-hover:bg-[#F4EFE6]",
    textColor: "text-[#2D5A3D]",
    borderColor: "border-stone-200 group-hover:border-stone-400",
    accentBadge: "Plantable Paper",
    subtitle: "Seed paper notebooks & recycled craft",
  },
};

export default function CategoryIcon({
  slug,
  className = "h-6 w-6",
}: {
  slug: string;
  className?: string;
}) {
  const visual = CATEGORY_VISUALS[slug];
  const IconComponent = visual ? visual.icon : Tag;
  return <IconComponent className={className} />;
}
