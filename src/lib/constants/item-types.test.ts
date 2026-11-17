import { describe, expect, it } from "vitest";

import {
  CREATABLE_ITEM_TYPES,
  editableItemFields,
  isCreatableItemType,
  itemTypeLabel,
  itemTypeSingularLabel,
  itemTypeSlug,
  SYSTEM_ITEM_TYPES,
  systemItemTypeBySlug,
  usesCodeEditor,
  usesMarkdownEditor,
} from "./item-types";

describe("item type helpers", () => {
  it("builds plural slugs and labels", () => {
    expect(itemTypeSlug("snippet")).toBe("snippets");
    expect(itemTypeLabel("snippet")).toBe("Snippets");
  });

  it("finds every system type by its slug", () => {
    for (const type of SYSTEM_ITEM_TYPES) {
      expect(systemItemTypeBySlug(itemTypeSlug(type.name))).toBe(type);
    }
  });

  it("returns undefined for unknown or singular slugs", () => {
    expect(systemItemTypeBySlug("snippet")).toBeUndefined();
    expect(systemItemTypeBySlug("videos")).toBeUndefined();
  });
});

describe("editableItemFields", () => {
  it("gives snippets and commands content and language", () => {
    expect(editableItemFields("snippet")).toEqual({ content: true, language: true, url: false });
    expect(editableItemFields("command")).toEqual({ content: true, language: true, url: false });
  });

  it("gives prompts and notes content only", () => {
    expect(editableItemFields("prompt")).toEqual({ content: true, language: false, url: false });
    expect(editableItemFields("note")).toEqual({ content: true, language: false, url: false });
  });

  it("gives links a URL only", () => {
    expect(editableItemFields("link")).toEqual({ content: false, language: false, url: true });
  });

  it("gives file types and unknown types no type-specific fields", () => {
    const none = { content: false, language: false, url: false };
    expect(editableItemFields("file")).toEqual(none);
    expect(editableItemFields("image")).toEqual(none);
    expect(editableItemFields("video")).toEqual(none);
  });
});

describe("CREATABLE_ITEM_TYPES", () => {
  it("is exactly the free system types, in canonical order", () => {
    const freeTypes = SYSTEM_ITEM_TYPES.filter((type) => !type.proOnly).map((type) => type.name);
    expect([...CREATABLE_ITEM_TYPES]).toEqual(freeTypes);
  });
});

describe("usesCodeEditor", () => {
  it("is true only for snippets and commands", () => {
    const codeTypes = SYSTEM_ITEM_TYPES.map((type) => type.name).filter(usesCodeEditor);
    expect(codeTypes).toEqual(["snippet", "command"]);
  });
});

describe("usesMarkdownEditor", () => {
  it("is true only for prompts and notes", () => {
    const markdownTypes = SYSTEM_ITEM_TYPES.map((type) => type.name).filter(usesMarkdownEditor);
    expect(markdownTypes).toEqual(["prompt", "note"]);
  });

  it("never overlaps with the code editor types", () => {
    for (const { name } of SYSTEM_ITEM_TYPES) {
      expect(usesMarkdownEditor(name) && usesCodeEditor(name)).toBe(false);
    }
  });
});

describe("isCreatableItemType", () => {
  it("accepts the creatable types and rejects file, image and unknown names", () => {
    for (const name of CREATABLE_ITEM_TYPES) expect(isCreatableItemType(name)).toBe(true);
    for (const name of ["file", "image", "widget", ""]) expect(isCreatableItemType(name)).toBe(false);
  });
});

describe("itemTypeSingularLabel", () => {
  it("capitalizes the type name", () => {
    expect(itemTypeSingularLabel("snippet")).toBe("Snippet");
    expect(itemTypeSingularLabel("link")).toBe("Link");
  });
});
