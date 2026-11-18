import { Code, FileText, FolderOpen, Search, Sparkles, Terminal, type LucideIcon } from "lucide-react";

import { SYSTEM_ITEM_TYPES, type SystemItemType } from "@/lib/constants/item-types";
import { getItemTypeStyle, type ItemTypeStyle } from "@/lib/item-type-styles";

type ItemTypeName = SystemItemType["name"];

// Colors and icons for a system type, shared with the app (ITEM_TYPE_STYLES).
export function typeStyle(name: ItemTypeName): ItemTypeStyle {
  return getItemTypeStyle(SYSTEM_ITEM_TYPES.find((type) => type.name === name)?.icon);
}

export interface HomeLinkData {
  label: string;
  href: string;
}

export const NAV_LINKS: HomeLinkData[] = [
  { label: "Features", href: "#features" },
  { label: "AI", href: "#ai" },
  { label: "Pricing", href: "#pricing" },
];

// Where developers scatter their knowledge today. Drawn marks (Lucide has no brand icons).
export interface ChaosTool {
  name: string;
  // Full class strings so Tailwind can detect them.
  className: string;
  paths: string[];
  rects?: { x: number; y: number; width: number; height: number; rx: number }[];
  circles?: { cx: number; cy: number; r: number }[];
}

export const CHAOS_TOOLS: ChaosTool[] = [
  {
    name: "Notion",
    className: "border-[#e5e5e5]/35 bg-[#e5e5e5]/12 text-[#e5e5e5] shadow-[#e5e5e5]/30",
    rects: [{ x: 4, y: 3, width: 16, height: 18, rx: 2 }],
    paths: ["M9 16V8l6 8V8"],
  },
  {
    name: "GitHub",
    className: "border-[#f5f5f5]/35 bg-[#f5f5f5]/12 text-[#f5f5f5] shadow-[#f5f5f5]/30",
    circles: [{ cx: 12, cy: 12, r: 9 }],
    paths: [
      "M9.5 19v-2.5c0-1 .3-1.6.8-2-2.6-.3-4.3-1.3-4.3-4.2 0-.9.3-1.6.8-2.2-.1-.5-.3-1.4.1-2.4 0 0 .7-.2 2.3.8a8 8 0 0 1 4.2 0c1.6-1 2.3-.8 2.3-.8.4 1 .2 1.9.1 2.4.5.6.8 1.3.8 2.2 0 2.9-1.7 3.9-4.3 4.2.5.4.8 1.1.8 2.1V19",
    ],
  },
  {
    name: "Slack",
    className: "border-[#e01e5a]/35 bg-[#e01e5a]/12 text-[#e01e5a] shadow-[#e01e5a]/30",
    paths: [
      "M9 3a2 2 0 0 0 0 4h2V5a2 2 0 0 0-2-2z",
      "M3 9a2 2 0 0 0 2 2h6V9a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2z",
      "M21 15a2 2 0 0 0-4 0v2h2a2 2 0 0 0 2-2z",
      "M15 21a2 2 0 0 0 2-2v-6h-2a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2z",
      "M15 3a2 2 0 0 0-2 2v6h2a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2z",
      "M9 21a2 2 0 0 0 2-2v-6H9a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2z",
    ],
  },
  {
    name: "VS Code",
    className: "border-[#3b9eff]/35 bg-[#3b9eff]/12 text-[#3b9eff] shadow-[#3b9eff]/30",
    paths: ["M17 3l4 2v14l-4 2-10-9 10-9z", "M7 12l-4-3v6l4-3z"],
  },
  {
    name: "Browser tabs",
    className: "border-[#a78bfa]/35 bg-[#a78bfa]/12 text-[#a78bfa] shadow-[#a78bfa]/30",
    rects: [{ x: 3, y: 5, width: 18, height: 14, rx: 2 }],
    paths: ["M3 9h18", "M7 5v4M11 5v4"],
  },
  {
    name: "Terminal",
    className: "border-[#06b6d4]/35 bg-[#06b6d4]/12 text-[#06b6d4] shadow-[#06b6d4]/30",
    paths: ["M5 7l5 5-5 5", "M12 17h7"],
  },
  {
    name: "Text file",
    className: "border-[#94a3b8]/35 bg-[#94a3b8]/12 text-[#94a3b8] shadow-[#94a3b8]/30",
    paths: ["M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z", "M14 3v5h5", "M9 13h6M9 17h4"],
  },
  {
    name: "Bookmark",
    className: "border-[#f59e0b]/35 bg-[#f59e0b]/12 text-[#f59e0b] shadow-[#f59e0b]/30",
    paths: ["M6 3h12v18l-6-4-6 4z"],
  },
];

export const PREVIEW_CARDS: { title: string; type: ItemTypeName }[] = [
  { title: "useDebounce", type: "snippet" },
  { title: "Code review", type: "prompt" },
  { title: "docker compose", type: "command" },
  { title: "Auth notes", type: "note" },
  { title: "Tailwind docs", type: "link" },
  { title: "Hero mockup", type: "image" },
];

export interface Feature {
  title: string;
  description: string;
  icon: LucideIcon;
  // The item type whose color the card uses.
  type: ItemTypeName;
}

export const FEATURES: Feature[] = [
  {
    title: "Code Snippets",
    description: "Save reusable code with syntax highlighting for any language, ready to copy in one click.",
    icon: Code,
    type: "snippet",
  },
  {
    title: "AI Prompts",
    description: "Keep your best prompts, system messages and workflows instead of digging through chat histories.",
    icon: Sparkles,
    type: "prompt",
  },
  {
    title: "Instant Search",
    description: "Press ⌘K and find anything across titles, content, tags and types before you finish typing.",
    icon: Search,
    type: "link",
  },
  {
    title: "Commands",
    description: "Stop scrolling bash history. Store the terminal commands you always forget, with notes.",
    icon: Terminal,
    type: "command",
  },
  {
    title: "Files & Docs",
    description: "Upload context files, configs, PDFs and images, and keep them next to the code they belong to.",
    icon: FileText,
    type: "file",
  },
  {
    title: "Collections",
    description: "Group items of any type into collections, and add one item to as many collections as you like.",
    icon: FolderOpen,
    type: "note",
  },
];

export const AI_FEATURES = [
  "Auto-tag suggestions for every item you save",
  "One-line summaries of long notes and files",
  "\"Explain this code\" for snippets you inherited",
  "Prompt optimizer that tightens your AI prompts",
];

export const AI_TAGS = ["react", "hooks", "typescript", "performance", "debounce"];

export type BillingPeriod = "monthly" | "yearly";

export interface PlanPrice {
  amount: string;
  period: string;
  note: string;
}

export interface PricingPlan {
  name: string;
  features: string[];
  cta: HomeLinkData;
  highlighted: boolean;
}

export const FREE_PLAN: PricingPlan & { price: PlanPrice } = {
  name: "Free",
  price: { amount: "$0", period: "/forever", note: "For trying DevStash out." },
  features: ["50 items", "3 collections", "All types except files & images", "Basic search"],
  cta: { label: "Get started", href: "/register" },
  highlighted: false,
};

export const PRO_PLAN: PricingPlan & { prices: Record<BillingPeriod, PlanPrice> } = {
  name: "Pro",
  prices: {
    monthly: { amount: "$8", period: "/month", note: "Billed monthly. Cancel anytime." },
    yearly: { amount: "$72", period: "/year", note: "Billed yearly. That's $6/month, 25% off." },
  },
  features: [
    "Unlimited items and collections",
    "File & image uploads",
    "AI tagging, summaries and code explanations",
    "AI prompt optimizer",
    "Export your data (JSON / ZIP)",
    "Priority support",
  ],
  // Signed-out href; signed-in users go to /settings (see PricingSection).
  cta: { label: "Go Pro", href: "/register" },
  highlighted: true,
};

export const FOOTER_COLUMNS: { title: string; links: HomeLinkData[] }[] = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "#features" },
      { label: "Pricing", href: "#pricing" },
      { label: "AI", href: "#ai" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Sign in", href: "/sign-in" },
      { label: "Create account", href: "/register" },
    ],
  },
];
