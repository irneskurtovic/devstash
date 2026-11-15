import type { Prisma } from "@/generated/prisma/client";

// Item type fields needed for icons, colors and labels.
export const itemTypeSelect = { id: true, name: true, icon: true, color: true } satisfies Prisma.ItemTypeSelect;
