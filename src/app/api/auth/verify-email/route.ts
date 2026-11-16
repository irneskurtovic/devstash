import { NextResponse, type NextRequest } from "next/server";

import { verifyEmailToken } from "@/lib/verification";

// Target of the link in the verification email.
export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token");

  let result: Awaited<ReturnType<typeof verifyEmailToken>> = "invalid";
  if (token) {
    try {
      result = await verifyEmailToken(token);
    } catch (error) {
      console.error("Email verification failed", error);
      result = "invalid";
    }
  }

  const target =
    result === "verified" ? new URL("/sign-in?verified=1", request.url) : new URL(`/verify-email?error=${result}`, request.url);
  return NextResponse.redirect(target);
}
