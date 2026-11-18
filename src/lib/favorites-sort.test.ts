import { describe, expect, it } from "vitest";

import { isFavoritesSort, sortFavoriteCollections, sortFavoriteItems } from "@/lib/favorites-sort";
import type { FavoriteCollection, FavoriteItem } from "@/types/favorites";

const type = (name: string) => ({ id: `system_${name}`, name, icon: "Code", color: "#000" });

function item(id: string, title: string, typeName: string, favoritedAt: string): FavoriteItem {
  return {
    id,
    title,
    description: null,
    isFavorite: true,
    isPinned: false,
    createdAt: new Date("2026-01-01T00:00:00Z"),
    lastUsedAt: null,
    type: type(typeName),
    tags: [],
    fileName: null,
    fileSize: null,
    favoritedAt: new Date(favoritedAt),
  };
}

function collection(id: string, name: string, typeNames: string[], favoritedAt: string): FavoriteCollection {
  return {
    id,
    name,
    description: null,
    isFavorite: true,
    itemCount: typeNames.length,
    types: typeNames.map(type),
    favoritedAt: new Date(favoritedAt),
  };
}

const ids = (records: { id: string }[]) => records.map((record) => record.id);

const items = [
  item("a", "useDebounce hook", "snippet", "2026-11-10T00:00:00Z"),
  item("b", "Refactor prompt", "prompt", "2026-11-12T00:00:00Z"),
  item("c", "docker compose up", "command", "2026-11-11T00:00:00Z"),
  item("d", "api helper", "snippet", "2026-11-09T00:00:00Z"),
];

describe("sortFavoriteItems", () => {
  it("sorts by date favorited, newest first", () => {
    expect(ids(sortFavoriteItems(items, "date"))).toEqual(["b", "c", "a", "d"]);
  });

  it("sorts by title A–Z, ignoring case", () => {
    expect(ids(sortFavoriteItems(items, "name"))).toEqual(["d", "c", "b", "a"]);
  });

  it("sorts by type in the system order, then by title", () => {
    expect(ids(sortFavoriteItems(items, "type"))).toEqual(["d", "a", "b", "c"]);
  });

  it("puts unknown types after system types", () => {
    const custom = item("e", "Custom thing", "recipe", "2026-11-10T00:00:00Z");
    const image = item("f", "Screenshot", "image", "2026-11-10T00:00:00Z");
    expect(ids(sortFavoriteItems([custom, image], "type"))).toEqual(["f", "e"]);
  });

  it("breaks ties by name, then id", () => {
    const sameDate = [
      item("z", "Beta", "note", "2026-11-10T00:00:00Z"),
      item("y", "alpha", "note", "2026-11-10T00:00:00Z"),
      item("x", "Alpha", "note", "2026-11-10T00:00:00Z"),
    ];
    expect(ids(sortFavoriteItems(sameDate, "date"))).toEqual(["x", "y", "z"]);
  });

  it("does not mutate the input", () => {
    const input = [...items];
    sortFavoriteItems(input, "name");
    expect(ids(input)).toEqual(ids(items));
  });
});

describe("sortFavoriteCollections", () => {
  const collections = [
    collection("c1", "React Patterns", ["snippet", "note"], "2026-11-10T00:00:00Z"),
    collection("c2", "AI Workflows", ["prompt"], "2026-11-12T00:00:00Z"),
    collection("c3", "Empty", [], "2026-11-13T00:00:00Z"),
    collection("c4", "design resources", ["link"], "2026-11-11T00:00:00Z"),
  ];

  it("sorts by date favorited, newest first", () => {
    expect(ids(sortFavoriteCollections(collections, "date"))).toEqual(["c3", "c2", "c4", "c1"]);
  });

  it("sorts by name A–Z, ignoring case", () => {
    expect(ids(sortFavoriteCollections(collections, "name"))).toEqual(["c2", "c4", "c3", "c1"]);
  });

  it("sorts by most common item type, empty collections last", () => {
    expect(ids(sortFavoriteCollections(collections, "type"))).toEqual(["c1", "c2", "c4", "c3"]);
  });
});

describe("isFavoritesSort", () => {
  it("accepts only the known sorts", () => {
    expect(isFavoritesSort("date")).toBe(true);
    expect(isFavoritesSort("type")).toBe(true);
    expect(isFavoritesSort("size")).toBe(false);
    expect(isFavoritesSort(null)).toBe(false);
  });
});
