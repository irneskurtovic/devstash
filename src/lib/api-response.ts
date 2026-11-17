import { NextResponse } from "next/server";

// `{ success: false, data: null, error }` JSON response used by the API routes.
export function errorResponse(error: string, status: number, headers?: HeadersInit) {
  return NextResponse.json({ success: false, data: null, error }, { status, headers });
}
