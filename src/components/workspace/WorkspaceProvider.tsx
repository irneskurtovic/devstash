"use client";

import { createContext, useContext } from "react";

import { APP_WORKSPACE, getWorkspace, workspacePaths, type Workspace, type WorkspaceKind, type WorkspacePaths } from "@/lib/workspace";

const WorkspaceContext = createContext<Workspace>(APP_WORKSPACE);

// Which workspace client components render in: read-only controls and link prefixes.
// Outside a provider they behave as the signed-in user's own app.
export function useWorkspace(): Workspace {
  return useContext(WorkspaceContext);
}

export function useWorkspacePaths(): WorkspacePaths {
  return workspacePaths(useWorkspace());
}

export function WorkspaceProvider({ kind, children }: { kind: WorkspaceKind; children: React.ReactNode }) {
  return <WorkspaceContext.Provider value={getWorkspace(kind)}>{children}</WorkspaceContext.Provider>;
}
