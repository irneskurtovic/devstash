import { NextResponse } from "next/server";

import { errorResponse } from "@/lib/api-response";
import { getItemDetail } from "@/lib/db/items";
import { loadReadableItem } from "@/lib/item-access";

// Full item for the drawer: the signed-in user's own items, plus demo-owned items for everyone
// (the public /demo showcase). Anything else is a 404, signed in or not.
export async function GET(_request: Request, ctx: RouteContext<"/api/items/[id]">) {
  const { id } = await ctx.params;
  try {
    const item = await loadReadableItem(id, getItemDetail);
    if (!item) {
      return errorResponse("Item not found", 404);
    }
    return NextResponse.json({ success: true, data: item, error: null });
  } catch (error) {
    console.error("Failed to load item", error);
    return errorResponse("Something went wrong. Please try again.", 500);
  }
}
