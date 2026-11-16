import "server-only";

import { Resend } from "resend";

// Resend's test sender only delivers to the Resend account owner until a domain is verified.
const EMAIL_FROM = process.env.EMAIL_FROM ?? "DevStash <onboarding@resend.dev>";

let resend: Resend | null = null;

function getResend(): Resend {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not set");
  }
  resend ??= new Resend(apiKey);
  return resend;
}

// Absolute base URL for links in emails. Not taken from the request, so a spoofed Host header can't poison links.
export function getAppUrl(): string {
  return (process.env.APP_URL ?? "http://localhost:3000").replace(/\/+$/, "");
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
}

interface ActionEmail {
  to: string;
  name: string | null;
  subject: string;
  intro: string;
  buttonLabel: string;
  url: string;
  footer: string;
}

// Plain-text + HTML email with one call-to-action button.
async function sendActionEmail({ to, name, subject, intro, buttonLabel, url, footer }: ActionEmail): Promise<void> {
  const greeting = name ? `Hi ${name},` : "Hi,";
  const { error } = await getResend().emails.send({
    from: EMAIL_FROM,
    to,
    subject,
    text: `${greeting}

${intro}

${url}

${footer}`,
    html: `<div style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.5;color:#18181b">
  <p>${escapeHtml(greeting)}</p>
  <p>${escapeHtml(intro)}</p>
  <p><a href="${escapeHtml(url)}" style="display:inline-block;padding:10px 18px;border-radius:6px;background:#6366f1;color:#fff;text-decoration:none;font-weight:600">${escapeHtml(buttonLabel)}</a></p>
  <p style="color:#71717a;font-size:13px">Or paste this link into your browser:<br>${escapeHtml(url)}</p>
  <p style="color:#71717a;font-size:13px">${escapeHtml(footer)}</p>
</div>`,
  });
  if (error) {
    throw new Error(`Failed to send "${subject}" email: ${error.message}`);
  }
}

export async function sendVerificationEmail(to: string, name: string | null, verifyUrl: string): Promise<void> {
  await sendActionEmail({
    to,
    name,
    subject: "Verify your DevStash email",
    intro: "Confirm your email address to finish setting up your DevStash account.",
    buttonLabel: "Verify email",
    url: verifyUrl,
    footer: "This link expires in 24 hours. If you didn't create an account, you can ignore this email.",
  });
}

export async function sendPasswordResetEmail(to: string, name: string | null, resetUrl: string): Promise<void> {
  await sendActionEmail({
    to,
    name,
    subject: "Reset your DevStash password",
    intro: "Someone asked to reset the password for your DevStash account. Choose a new password with the link below.",
    buttonLabel: "Reset password",
    url: resetUrl,
    footer: "This link expires in 1 hour. If you didn't ask for a reset, you can ignore this email; your password won't change.",
  });
}
