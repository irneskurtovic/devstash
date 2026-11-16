import { CredentialsSignin } from "next-auth";

export const EMAIL_NOT_VERIFIED = "email_not_verified";

// Thrown by the Credentials provider after a correct password for an unverified account.
export class EmailNotVerifiedError extends CredentialsSignin {
  code = EMAIL_NOT_VERIFIED;
}

export const RATE_LIMITED = "rate_limited";

// Thrown by the Credentials provider when an IP + email pair has too many sign-in attempts.
export class RateLimitedError extends CredentialsSignin {
  code = RATE_LIMITED;
}
