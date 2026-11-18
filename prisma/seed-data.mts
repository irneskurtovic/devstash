// Demo data for prisma/seed.mts. Content only — no database access here.
import type { SYSTEM_ITEM_TYPES } from "../src/lib/constants/item-types";
import { DEMO_USER_EMAIL } from "../src/lib/demo-account";

type SystemTypeName = (typeof SYSTEM_ITEM_TYPES)[number]["name"];

export interface SeedItem {
  type: SystemTypeName;
  title: string;
  description: string;
  content?: string;
  language?: string;
  url?: string;
  tags: string[];
  isFavorite?: boolean;
  isPinned?: boolean;
  lastUsedHoursAgo?: number;
}

export interface SeedCollection {
  name: string;
  description: string;
  isFavorite?: boolean;
  items: SeedItem[];
}

// No password: signing in as demo uses DEMO_ADMIN_PASSWORD (see src/lib/credentials.ts).
export const DEMO_USER = {
  email: DEMO_USER_EMAIL,
  name: "Demo User",
  isPro: false,
};

const reactPatterns: SeedCollection = {
  name: "React Patterns",
  description: "Reusable React patterns and hooks",
  isFavorite: true,
  items: [
    {
      type: "snippet",
      title: "useDebounce & useLocalStorage hooks",
      description: "Debounce a fast-changing value and persist state to localStorage",
      language: "typescript",
      tags: ["react", "hooks"],
      isPinned: true,
      isFavorite: true,
      lastUsedHoursAgo: 2,
      content: `import { useEffect, useState } from "react";

export function useDebounce<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);

  return debounced;
}

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    if (typeof window === "undefined") return initialValue;
    const stored = window.localStorage.getItem(key);
    return stored ? (JSON.parse(stored) as T) : initialValue;
  });

  useEffect(() => {
    window.localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue] as const;
}`,
    },
    {
      type: "snippet",
      title: "Context provider & compound components",
      description: "Typed context with a guard hook, used to build a compound Tabs component",
      language: "typescript",
      tags: ["react", "patterns", "context"],
      lastUsedHoursAgo: 26,
      content: `import { createContext, useContext, useState, type ReactNode } from "react";

interface TabsContextValue {
  active: string;
  setActive: (id: string) => void;
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabs() {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error("Tabs.* must be used inside <Tabs>");
  return ctx;
}

export function Tabs({ defaultTab, children }: { defaultTab: string; children: ReactNode }) {
  const [active, setActive] = useState(defaultTab);
  return <TabsContext.Provider value={{ active, setActive }}>{children}</TabsContext.Provider>;
}

Tabs.Trigger = function Trigger({ id, children }: { id: string; children: ReactNode }) {
  const { active, setActive } = useTabs();
  return (
    <button aria-selected={active === id} onClick={() => setActive(id)}>
      {children}
    </button>
  );
};

Tabs.Panel = function Panel({ id, children }: { id: string; children: ReactNode }) {
  const { active } = useTabs();
  return active === id ? <div>{children}</div> : null;
};`,
    },
    {
      type: "snippet",
      title: "cn, formatDate & groupBy utilities",
      description: "Small TypeScript helpers used across React projects",
      language: "typescript",
      tags: ["typescript", "utils"],
      lastUsedHoursAgo: 72,
      content: `import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string, locale = "en-US") {
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(new Date(date));
}

export function groupBy<T, K extends PropertyKey>(items: T[], getKey: (item: T) => K) {
  return items.reduce(
    (groups, item) => {
      (groups[getKey(item)] ??= []).push(item);
      return groups;
    },
    {} as Record<K, T[]>,
  );
}`,
    },
  ],
};

const aiWorkflows: SeedCollection = {
  name: "AI Workflows",
  description: "AI prompts and workflow automations",
  isFavorite: true,
  items: [
    {
      type: "prompt",
      title: "Thorough code review",
      description: "Review a diff for bugs, security issues and readability",
      tags: ["ai", "code-review"],
      isPinned: true,
      lastUsedHoursAgo: 5,
      content: `You are a senior software engineer doing a code review.

Review the code below and report, in order of severity:
1. Bugs and logic errors (include the input that triggers each one)
2. Security issues (injection, missing auth checks, unsafe input handling)
3. Performance problems (N+1 queries, unnecessary work, re-renders)
4. Readability and naming

For each finding give the line, the problem, and a concrete fix.
Skip style nitpicks a formatter would catch. If the code is fine, say so.

Code:
"""
{{code}}
"""`,
    },
    {
      type: "prompt",
      title: "Generate documentation",
      description: "Write JSDoc comments and a README section for a module",
      tags: ["ai", "docs"],
      isFavorite: true,
      lastUsedHoursAgo: 48,
      content: `Write documentation for the module below.

1. Add JSDoc comments to every exported function, type and constant:
   a one-line summary, @param and @returns tags, and an @example where usage isn't obvious.
2. Write a README section with: what the module does, installation/setup,
   a short usage example, and a table of the public API.

Keep it concise and accurate — don't document behaviour the code doesn't have.

Module:
"""
{{code}}
"""`,
    },
    {
      type: "prompt",
      title: "Refactoring assistant",
      description: "Refactor code for clarity without changing behaviour",
      tags: ["ai", "refactoring"],
      lastUsedHoursAgo: 120,
      content: `Refactor the code below to improve readability and maintainability.

Rules:
- Do not change external behaviour or public signatures.
- Prefer small, focused functions and descriptive names.
- Remove duplication and dead code.
- Keep the existing language, framework and style conventions.

Return the refactored code, then a bullet list of each change and why it helps.
Flag anything that looks like a bug but leave it unchanged.

Code:
"""
{{code}}
"""`,
    },
  ],
};

const devOps: SeedCollection = {
  name: "DevOps",
  description: "Infrastructure and deployment resources",
  items: [
    {
      type: "snippet",
      title: "Next.js multi-stage Dockerfile",
      description: "Small production image using Next.js standalone output",
      language: "dockerfile",
      tags: ["docker", "nextjs", "deployment"],
      lastUsedHoursAgo: 30,
      content: `FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN addgroup -S app && adduser -S app -G app
COPY --from=builder /app/public ./public
COPY --from=builder --chown=app:app /app/.next/standalone ./
COPY --from=builder --chown=app:app /app/.next/static ./.next/static
USER app
EXPOSE 3000
CMD ["node", "server.js"]`,
    },
    {
      type: "command",
      title: "Deploy: migrate, seed & start",
      description: "Production deploy steps for a Prisma + Next.js app",
      language: "bash",
      tags: ["deployment", "prisma"],
      isPinned: true,
      lastUsedHoursAgo: 8,
      content: `npm ci && npx prisma migrate deploy && npx prisma db seed && npm run build && npm run start`,
    },
    {
      type: "link",
      title: "Docker documentation",
      description: "Official Docker docs: guides, manuals and reference",
      url: "https://docs.docker.com/",
      tags: ["docker", "docs"],
    },
    {
      type: "link",
      title: "GitHub Actions documentation",
      description: "Workflows, runners and CI/CD with GitHub Actions",
      url: "https://docs.github.com/en/actions",
      tags: ["ci-cd", "github", "docs"],
    },
  ],
};

const terminalCommands: SeedCollection = {
  name: "Terminal Commands",
  description: "Useful shell commands for everyday development",
  items: [
    {
      type: "command",
      title: "Undo last commit, keep changes",
      description: "Move HEAD back one commit and keep the changes staged",
      language: "bash",
      tags: ["git"],
      isFavorite: true,
      lastUsedHoursAgo: 1,
      content: `git reset --soft HEAD~1`,
    },
    {
      type: "command",
      title: "Clean up Docker resources",
      description: "Remove stopped containers, unused images, networks and build cache",
      language: "bash",
      tags: ["docker", "cleanup"],
      lastUsedHoursAgo: 96,
      content: `docker system prune -a --volumes`,
    },
    {
      type: "command",
      title: "Kill process on a port",
      description: "Find and kill whatever is listening on port 3000",
      language: "bash",
      tags: ["process", "ports"],
      lastUsedHoursAgo: 12,
      content: `lsof -ti tcp:3000 | xargs kill -9`,
    },
    {
      type: "command",
      title: "Check & update outdated packages",
      description: "List outdated npm dependencies, then update within semver ranges",
      language: "bash",
      tags: ["npm", "dependencies"],
      content: `npm outdated && npm update`,
    },
  ],
};

const designResources: SeedCollection = {
  name: "Design Resources",
  description: "UI/UX resources and references",
  items: [
    {
      type: "link",
      title: "Tailwind CSS documentation",
      description: "Utility classes, theming and v4 configuration reference",
      url: "https://tailwindcss.com/docs",
      tags: ["css", "tailwind"],
      isFavorite: true,
      lastUsedHoursAgo: 3,
    },
    {
      type: "link",
      title: "shadcn/ui",
      description: "Accessible, copy-paste React components built on Tailwind",
      url: "https://ui.shadcn.com",
      tags: ["components", "react"],
    },
    {
      type: "link",
      title: "Material Design 3",
      description: "Google's open-source design system: guidelines, components and tokens",
      url: "https://m3.material.io",
      tags: ["design-system"],
    },
    {
      type: "link",
      title: "Lucide icons",
      description: "Open-source icon library used by DevStash",
      url: "https://lucide.dev/icons/",
      tags: ["icons"],
    },
  ],
};

export const SEED_COLLECTIONS: SeedCollection[] = [
  reactPatterns,
  aiWorkflows,
  devOps,
  terminalCommands,
  designResources,
];
