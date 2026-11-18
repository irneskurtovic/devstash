// The demo account that owns the public showcase. Its email is reserved: nobody can register it,
// sign in to it with GitHub, or reset, change or delete it. Only the owner signs in, with DEMO_ADMIN_PASSWORD.
// No server-only import, so the seed and scripts can share the constant.
export const DEMO_USER_EMAIL = "demo@devstash.io";

export function isDemoEmail(email: string | null | undefined): boolean {
  return email?.trim().toLowerCase() === DEMO_USER_EMAIL;
}

// Sign-in callback rule: the demo email may only sign in through the owner's credentials check.
export function isSignInAllowed(provider: string | undefined, email: string | null | undefined): boolean {
  return provider === "credentials" || !isDemoEmail(email);
}
