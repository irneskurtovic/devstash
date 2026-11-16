import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { getItemDetail } from "@/lib/db/items";

function errorResponse(error: string, status: number) {
  return NextResponse.json({ success: false, data: null, error }, { status });
}

export async function GET(_request: Request, ctx: RouteContext<"/api/items/[id]">) {
  const session = await auth();
  if (!session?.user?.id) {
    return errorResponse("Unauthorized", 401);
  }

  const { id } = await ctx.params;
  try {
    const item = await getItemDetail(id);
    if (!item) {
      return errorResponse("Item not found", 404);
    }
    return NextResponse.json({ success: true, data: item, error: null });
  } catch (error) {
    console.error("Failed to load item", error);
    return errorResponse("Something went wrong. Please try again.", 500);
  }
}
