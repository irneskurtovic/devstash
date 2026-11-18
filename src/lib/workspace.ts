// A workspace is one set of the app's pages: the signed-in user's own ("app"), or the public,
// read-only showcase of the demo user's data under /demo ("demo"). Client-safe (no server imports).
export type WorkspaceKind = "app" | "demo";

export const DEMO_BASE_PATH = "/demo";

export interface Workspace {
  kind: WorkspaceKind;
  // Hides create, edit, delete, favorite, pin, upload, settings and AI controls.
  readOnly: boolean;
  // Prefix for workspace links ("" for the app, "/demo" for the showcase).
  basePath: string;
}

export const APP_WORKSPACE: Workspace = { kind: "app", readOnly: false, basePath: "" };
export const DEMO_WORKSPACE: Workspace = { kind: "demo", readOnly: true, basePath: DEMO_BASE_PATH };

export function getWorkspace(kind: WorkspaceKind): Workspace {
  return kind === "demo" ? DEMO_WORKSPACE : APP_WORKSPACE;
}

export interface WorkspacePaths {
  dashboard: string;
  itemType: (slug: string) => string;
  collections: string;
  collection: (id: string) => string;
}

// Links inside a workspace. The demo's dashboard is /demo itself; the app's is /dashboard.
export function workspacePaths({ basePath }: Pick<Workspace, "basePath">): WorkspacePaths {
  return {
    dashboard: basePath || "/dashboard",
    itemType: (slug) => `${basePath}/items/${slug}`,
    collections: `${basePath}/collections`,
    collection: (id) => `${basePath}/collections/${encodeURIComponent(id)}`,
  };
}

// Page title for a workspace page, e.g. "Snippets · DevStash" or "Snippets · DevStash Demo".
export function workspaceTitle(kind: WorkspaceKind, page: string): string {
  return `${page} · ${kind === "demo" ? "DevStash Demo" : "DevStash"}`;
}
