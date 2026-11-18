import { describe, expect, it } from "vitest";

import { APP_WORKSPACE, DEMO_WORKSPACE, getWorkspace, workspacePaths, workspaceTitle } from "@/lib/workspace";

describe("getWorkspace", () => {
  it("makes the demo read-only under /demo and keeps the app editable at the root", () => {
    expect(getWorkspace("demo")).toEqual({ kind: "demo", readOnly: true, basePath: "/demo" });
    expect(getWorkspace("app")).toEqual({ kind: "app", readOnly: false, basePath: "" });
  });
});

describe("workspacePaths", () => {
  it("builds the app's links", () => {
    const paths = workspacePaths(APP_WORKSPACE);
    expect(paths.dashboard).toBe("/dashboard");
    expect(paths.itemType("snippets")).toBe("/items/snippets");
    expect(paths.collections).toBe("/collections");
    expect(paths.collection("col_1")).toBe("/collections/col_1");
  });

  it("keeps demo links inside /demo, with /demo itself as the dashboard", () => {
    const paths = workspacePaths(DEMO_WORKSPACE);
    expect(paths.dashboard).toBe("/demo");
    expect(paths.itemType("files")).toBe("/demo/items/files");
    expect(paths.collections).toBe("/demo/collections");
    expect(paths.collection("col_1")).toBe("/demo/collections/col_1");
  });

  it("encodes collection ids", () => {
    expect(workspacePaths(APP_WORKSPACE).collection("a/b?c")).toBe("/collections/a%2Fb%3Fc");
  });
});

describe("workspaceTitle", () => {
  it("marks demo pages", () => {
    expect(workspaceTitle("app", "Snippets")).toBe("Snippets · DevStash");
    expect(workspaceTitle("demo", "Snippets")).toBe("Snippets · DevStash Demo");
  });
});
