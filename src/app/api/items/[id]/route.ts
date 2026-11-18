import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { errorResponse } from "@/lib/api-response";
import { getItemDetail } from "@/lib/db/items";

export async function GET(_request: Request, ctx: RouteContext<"/api/items/[id]">) {
  const session = await auth();
  if (!session?.user?.id) {
    return errorResponse("Unauthorized", 401);
  }

  const { id } = await ctx.params;
  try {
    const item = await getItemDetail(session.user.id, id);
    if (!item) {
      return errorResponse("Item not found", 404);
    }
    return NextResponse.json({ success: true, data: item, error: null });
  } catch (error) {
    console.error("Failed to load item", error);
    return errorResponse("Something went wrong. Please try again.", 500);
  }
}
