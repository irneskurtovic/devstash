import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";

import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { getClientIp, rateLimit, rateLimitMessage, retryAfterSeconds } from "@/lib/rate-limit";
import { registerSchema } from "@/lib/validations/auth";
import { EMAIL_VERIFICATION_ENABLED, sendVerification } from "@/lib/verification";

const BCRYPT_ROUNDS = 12;

function errorResponse(error: string, status: number) {
  return NextResponse.json({ success: false, data: null, error }, { status });
}

export async function POST(request: Request) {
  const { success: allowed, reset } = await rateLimit("register", getClientIp(request.headers));
  if (!allowed) {
    return NextResponse.json(
      { success: false, data: null, error: rateLimitMessage(reset) },
      { status: 429, headers: { "Retry-After": String(retryAfterSeconds(reset)) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse("Invalid JSON body", 400);
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse(parsed.error.issues[0]?.message ?? "Invalid input", 400);
  }

  const { name, email, password } = parsed.data;
  const duplicateEmail = () => errorResponse("An account with this email already exists", 409);

  try {
    const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
    if (existing) {
      return duplicateEmail();
    }

    const user = await prisma.user.create({
      data: { name, email, password: await bcrypt.hash(password, BCRYPT_ROUNDS) },
      select: { id: true, name: true, email: true },
    });

    const verificationRequired = EMAIL_VERIFICATION_ENABLED;
    // The account exists even if the email fails; the user can request a new link.
    let verificationEmailSent = false;
    if (verificationRequired) {
      try {
        await sendVerification(user.email, user.name);
        verificationEmailSent = true;
      } catch (error) {
        console.error("Verification email failed", error);
      }
    }

    return NextResponse.json(
      { success: true, data: { ...user, verificationRequired, verificationEmailSent }, error: null },
      { status: 201 },
    );
  } catch (error) {
    // A concurrent request may have created the same email between the check and the insert.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return duplicateEmail();
    }
    console.error("Registration failed", error);
    return errorResponse("Something went wrong. Please try again.", 500);
  }
}
