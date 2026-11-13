// Temporary mock data for the dashboard UI. Replace with Prisma queries once the database is set up.

export type ContentType = "TEXT" | "URL" | "FILE";

export interface MockUser {
  id: string;
  name: string;
  email: string;
  image: string | null;
  isPro: boolean;
}

export interface MockItemType {
  id: string;
  name: string;
  slug: string;
  icon: string;
  color: string;
  contentType: ContentType;
  isSystem: boolean;
  itemCount: number;
}

export interface MockCollection {
  id: string;
  name: string;
  description: string;
  isFavorite: boolean;
  itemCount: number;
}

export interface MockItem {
  id: string;
  title: string;
  description: string;
  contentType: ContentType;
  content: string | null;
  language: string | null;
  url: string | null;
  fileName: string | null;
  itemTypeId: string;
  collectionIds: string[];
  tags: string[];
  isFavorite: boolean;
  isPinned: boolean;
  createdAt: string;
  lastUsedAt: string | null;
}

export const currentUser: MockUser = {
  id: "user_1",
  name: "John Doe",
  email: "demo@devstash.io",
  image: null,
  isPro: true,
};

export const itemTypes: MockItemType[] = [
  { id: "type_snippet", name: "Snippet", slug: "snippets", icon: "Code", color: "#3b82f6", contentType: "TEXT", isSystem: true, itemCount: 24 },
  { id: "type_prompt", name: "Prompt", slug: "prompts", icon: "Sparkles", color: "#8b5cf6", contentType: "TEXT", isSystem: true, itemCount: 18 },
  { id: "type_command", name: "Command", slug: "commands", icon: "Terminal", color: "#f97316", contentType: "TEXT", isSystem: true, itemCount: 15 },
  { id: "type_note", name: "Note", slug: "notes", icon: "StickyNote", color: "#fde047", contentType: "TEXT", isSystem: true, itemCount: 12 },
  { id: "type_file", name: "File", slug: "files", icon: "File", color: "#6b7280", contentType: "FILE", isSystem: true, itemCount: 5 },
  { id: "type_image", name: "Image", slug: "images", icon: "Image", color: "#ec4899", contentType: "FILE", isSystem: true, itemCount: 3 },
  { id: "type_link", name: "Link", slug: "links", icon: "Link", color: "#10b981", contentType: "URL", isSystem: true, itemCount: 8 },
];

export const collections: MockCollection[] = [
  { id: "col_react", name: "React Patterns", description: "Common React patterns and hooks", isFavorite: true, itemCount: 12 },
  { id: "col_python", name: "Python Snippets", description: "Useful Python code snippets", isFavorite: false, itemCount: 8 },
  { id: "col_context", name: "Context Files", description: "AI context files for projects", isFavorite: true, itemCount: 5 },
  { id: "col_interview", name: "Interview Prep", description: "Technical interview preparation", isFavorite: false, itemCount: 24 },
  { id: "col_git", name: "Git Commands", description: "Frequently used git commands", isFavorite: true, itemCount: 15 },
  { id: "col_ai", name: "AI Prompts", description: "Curated AI prompts for coding", isFavorite: false, itemCount: 18 },
];

export const items: MockItem[] = [
  {
    id: "item_1",
    title: "useAuth Hook",
    description: "Custom authentication hook for React applications",
    contentType: "TEXT",
    content: "export function useAuth() {\n  const [user, setUser] = useState<User | null>(null);\n  // ...\n  return { user, setUser };\n}",
    language: "typescript",
    url: null,
    fileName: null,
    itemTypeId: "type_snippet",
    collectionIds: ["col_react", "col_interview"],
    tags: ["react", "auth", "hooks"],
    isFavorite: true,
    isPinned: true,
    createdAt: "2026-01-15T10:00:00Z",
    lastUsedAt: "2026-11-12T09:30:00Z",
  },
  {
    id: "item_2",
    title: "API Error Handling Pattern",
    description: "Fetch wrapper with exponential backoff retry logic",
    contentType: "TEXT",
    content: "async function fetchWithRetry(url: string, retries = 3) {\n  // ...\n}",
    language: "typescript",
    url: null,
    fileName: null,
    itemTypeId: "type_snippet",
    collectionIds: ["col_react"],
    tags: ["api", "fetch", "error-handling"],
    isFavorite: false,
    isPinned: true,
    createdAt: "2026-01-12T14:20:00Z",
    lastUsedAt: "2026-11-10T16:00:00Z",
  },
  {
    id: "item_3",
    title: "React Docs",
    description: "Official React documentation",
    contentType: "URL",
    content: null,
    language: null,
    url: "https://react.dev",
    fileName: null,
    itemTypeId: "type_link",
    collectionIds: ["col_react", "col_interview"],
    tags: ["react", "docs"],
    isFavorite: false,
    isPinned: false,
    createdAt: "2026-01-10T08:00:00Z",
    lastUsedAt: "2026-11-08T11:15:00Z",
  },
  {
    id: "item_4",
    title: "Component Composition Notes",
    description: "Notes on compound components and render props",
    contentType: "TEXT",
    content: "## Compound components\n\nShare implicit state via context...",
    language: null,
    url: null,
    fileName: null,
    itemTypeId: "type_note",
    collectionIds: ["col_react"],
    tags: ["react", "patterns"],
    isFavorite: false,
    isPinned: false,
    createdAt: "2026-01-08T12:00:00Z",
    lastUsedAt: null,
  },
  {
    id: "item_5",
    title: "List Comprehension Examples",
    description: "Common list and dict comprehension patterns",
    contentType: "TEXT",
    content: "squares = [x * x for x in range(10)]\nlookup = {k: v for k, v in pairs}",
    language: "python",
    url: null,
    fileName: null,
    itemTypeId: "type_snippet",
    collectionIds: ["col_python"],
    tags: ["python", "basics"],
    isFavorite: false,
    isPinned: false,
    createdAt: "2026-01-06T09:00:00Z",
    lastUsedAt: "2026-11-05T10:00:00Z",
  },
  {
    id: "item_6",
    title: "Virtualenv Setup Notes",
    description: "How to set up and activate a Python virtual environment",
    contentType: "TEXT",
    content: "python -m venv .venv\nsource .venv/bin/activate",
    language: null,
    url: null,
    fileName: null,
    itemTypeId: "type_note",
    collectionIds: ["col_python"],
    tags: ["python", "setup"],
    isFavorite: false,
    isPinned: false,
    createdAt: "2026-01-05T09:00:00Z",
    lastUsedAt: null,
  },
  {
    id: "item_7",
    title: "CLAUDE.md Template",
    description: "Project context file template for AI assistants",
    contentType: "FILE",
    content: null,
    language: null,
    url: null,
    fileName: "CLAUDE.md",
    itemTypeId: "type_file",
    collectionIds: ["col_context"],
    tags: ["ai", "context"],
    isFavorite: true,
    isPinned: false,
    createdAt: "2026-01-04T15:00:00Z",
    lastUsedAt: "2026-11-11T13:45:00Z",
  },
  {
    id: "item_8",
    title: "Coding Standards Note",
    description: "Team coding standards to include as AI context",
    contentType: "TEXT",
    content: "- Strict TypeScript\n- Server components by default",
    language: null,
    url: null,
    fileName: null,
    itemTypeId: "type_note",
    collectionIds: ["col_context", "col_interview"],
    tags: ["ai", "standards"],
    isFavorite: false,
    isPinned: false,
    createdAt: "2026-01-03T10:00:00Z",
    lastUsedAt: null,
  },
  {
    id: "item_9",
    title: "Undo Last Commit",
    description: "Undo the last commit but keep the changes staged",
    contentType: "TEXT",
    content: "git reset --soft HEAD~1",
    language: "bash",
    url: null,
    fileName: null,
    itemTypeId: "type_command",
    collectionIds: ["col_git"],
    tags: ["git"],
    isFavorite: true,
    isPinned: false,
    createdAt: "2026-01-02T11:00:00Z",
    lastUsedAt: "2026-11-12T17:20:00Z",
  },
  {
    id: "item_10",
    title: "Git Branching Workflow",
    description: "Notes on our feature branch workflow",
    contentType: "TEXT",
    content: "1. Branch from main\n2. Commit\n3. Merge and delete branch",
    language: null,
    url: null,
    fileName: null,
    itemTypeId: "type_note",
    collectionIds: ["col_git"],
    tags: ["git", "workflow"],
    isFavorite: false,
    isPinned: false,
    createdAt: "2026-01-01T09:00:00Z",
    lastUsedAt: null,
  },
  {
    id: "item_11",
    title: "Code Review Prompt",
    description: "Prompt for a thorough AI code review",
    contentType: "TEXT",
    content: "Review the following code for bugs, security issues and performance problems...",
    language: null,
    url: null,
    fileName: null,
    itemTypeId: "type_prompt",
    collectionIds: ["col_ai", "col_interview"],
    tags: ["ai", "review"],
    isFavorite: false,
    isPinned: false,
    createdAt: "2025-12-28T10:00:00Z",
    lastUsedAt: "2026-11-09T14:00:00Z",
  },
  {
    id: "item_12",
    title: "Refactor Prompt",
    description: "Prompt to refactor code for readability",
    contentType: "TEXT",
    content: "Refactor this code to improve readability without changing behavior...",
    language: null,
    url: null,
    fileName: null,
    itemTypeId: "type_prompt",
    collectionIds: ["col_ai"],
    tags: ["ai", "refactor"],
    isFavorite: false,
    isPinned: false,
    createdAt: "2025-12-26T10:00:00Z",
    lastUsedAt: null,
  },
  {
    id: "item_13",
    title: "Debounce Utility",
    description: "Generic debounce function in TypeScript",
    contentType: "TEXT",
    content: "export function debounce<T extends unknown[]>(fn: (...args: T) => void, ms: number) {\n  // ...\n}",
    language: "typescript",
    url: null,
    fileName: null,
    itemTypeId: "type_snippet",
    collectionIds: ["col_ai", "col_interview"],
    tags: ["typescript", "utils"],
    isFavorite: false,
    isPinned: false,
    createdAt: "2025-12-20T10:00:00Z",
    lastUsedAt: null,
  },
  {
    id: "item_14",
    title: "Architecture Diagram",
    description: "System architecture overview image",
    contentType: "FILE",
    content: null,
    language: null,
    url: null,
    fileName: "architecture.png",
    itemTypeId: "type_image",
    collectionIds: [],
    tags: ["architecture"],
    isFavorite: false,
    isPinned: false,
    createdAt: "2025-12-18T10:00:00Z",
    lastUsedAt: null,
  },
];
