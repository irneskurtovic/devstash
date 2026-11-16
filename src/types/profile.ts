import type { ItemTypeSummary } from "@/types/item-type";

export interface ProfileUser {
  name: string | null;
  email: string;
  image: string | null;
  createdAt: Date;
  // Credentials account; OAuth-only users have no password to change.
  hasPassword: boolean;
}

export interface ProfileTypeCount extends ItemTypeSummary {
  itemCount: number;
}

export interface ProfileStats {
  items: number;
  collections: number;
  // System item types in canonical order, including types with no items.
  types: ProfileTypeCount[];
}
