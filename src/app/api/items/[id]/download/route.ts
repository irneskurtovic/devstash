import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { getItemFile } from "@/lib/db/items";
import { contentDisposition } from "@/lib/file-uploads";
import { getFile } from "@/lib/r2";

function errorResponse(error: string, status: number) {
  return NextResponse.json({ success: false, data: null, error }, { status });
}

// Streams an item's file from R2 through the app (same origin, so no bucket CORS setup).
// ?inline=1 lets image items display in an <img>; everything else downloads as an attachment.
export async function GET(request: Request, ctx: RouteContext<"/api/items/[id]/download">) {
  const session = await auth();
  if (!session?.user?.id) return errorResponse("Unauthorized", 401);

  const { id } = await ctx.params;
  try {
    const item = await getItemFile(id);
    if (!item) return errorResponse("File not found", 404);

    const file = await getFile(item.fileKey);
    if (!file) return errorResponse("File not found", 404);

    const inline = new URL(request.url).searchParams.get("inline") === "1" && item.typeName === "image";
    const headers = new Headers({
      "Content-Type": file.contentType,
      "Content-Disposition": contentDisposition(inline ? "inline" : "attachment", item.fileName),
      "X-Content-Type-Options": "nosniff",
      // Uploaded SVGs can contain scripts: never let a served file run code or load anything.
      "Content-Security-Policy": "default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'; sandbox",
      "Cache-Control": "private, max-age=300",
    });
    if (file.size !== undefined) headers.set("Content-Length", String(file.size));

    return new Response(file.body, { headers });
  } catch (error) {
    console.error("Failed to download file", error);
    return errorResponse("Something went wrong. Please try again.", 500);
  }
}
