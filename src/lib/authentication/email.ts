import { after } from "next/server";
import { Resend } from "resend";

import { env } from "@/env";

import { siteConfig } from "@/lib/site";
import { routes } from "../routes";

const resend = env.RESEND_API_KEY ? new Resend(env.RESEND_API_KEY) : null;

type Email = {
  to: string;
  subject: string;
  html: string;
  text: string;
};

function logEmail({ to, subject, text }: Email) {
  console.info(`\n[email] to: ${to}\n[email] subject: ${subject}\n${text}\n`);
}

export async function sendEmail(email: Email) {
  if (!resend) {
    // Development fallback: env.ts refuses to boot in production without RESEND_API_KEY.
    logEmail(email);
    return;
  }

  const { error } = await resend.emails.send({
    from: env.EMAIL_FROM,
    ...email,
  });

  if (error) {
    if (env.NODE_ENV !== "production") {
      // Common in development: Resend's test mode only delivers to your own address
      // until you verify a domain. Print the email so the link is still usable.
      console.warn(
        `[email] Resend rejected the email: ${error.message}\n[email] Printing it instead:`,
      );
      logEmail(email);
      return;
    }
    throw new Error(
      `[email] Failed to send "${email.subject}" to ${email.to}: ${error.message}`,
    );
  }
}

/**
 * Sends an email after the response is returned.
 *
 * Responding before the email provider answers keeps response times identical
 * whether or not an account exists (no user enumeration through timing), and
 * `after()` keeps the serverless function alive until the email is sent.
 */
export function sendEmailInBackground(email: Email) {
  const task = () =>
    sendEmail(email).catch((error: unknown) => {
      console.error(error);
    });

  try {
    after(task);
  } catch {
    // Outside a request scope (scripts, tests): send immediately.
    void task();
  }
}

/* ─── Templates ──────────────────────────────────────────────────── */

const escapeHtml = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

function layout({
  heading,
  body,
  action,
  url,
  footer,
}: {
  heading: string;
  body: string;
  action: string;
  url: string;
  footer: string;
}) {
  const safeUrl = escapeHtml(url);
  return `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:32px 16px;background:#eef1f4;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#14202b;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:8px;">
      <tr><td style="padding:32px;">
        <p style="margin:0 0 24px;font-size:14px;font-weight:600;">${escapeHtml(siteConfig.name)}</p>
        <h1 style="margin:0 0 12px;font-size:22px;line-height:1.3;">${heading}</h1>
        <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#4a5866;">${body}</p>
        <a href="${safeUrl}" style="display:inline-block;padding:12px 20px;background:#0b5d52;color:#ffffff;text-decoration:none;border-radius:6px;font-size:15px;font-weight:600;">${action}</a>
        <p style="margin:24px 0 0;font-size:13px;line-height:1.6;color:#5a6875;">${footer}</p>
        <p style="margin:16px 0 0;font-size:12px;line-height:1.6;color:#5a6875;word-break:break-all;">If the button doesn't work, paste this link into your browser:<br>${safeUrl}</p>
      </td></tr>
    </table>
  </body>
</html>`;
}

export function verificationEmail({
  to,
  name,
  url,
}: {
  to: string;
  name: string;
  url: string;
}): Email {
  const greeting = name ? `Hi ${escapeHtml(name)}, confirm` : "Confirm";
  return {
    to,
    subject: `Verify your email for ${siteConfig.name}`,
    html: layout({
      heading: "Verify your email",
      body: `${greeting} this is your email address to finish setting up your account.`,
      action: "Verify email",
      url,
      footer:
        "This link expires in 24 hours. If you didn't create an account, you can ignore this email.",
    }),
    text: `Verify your email for ${siteConfig.name}:\n${url}\n\nThis link expires in 24 hours. If you didn't create an account, ignore this email.`,
  };
}

export function resetPasswordEmail({
  to,
  name,
  url,
}: {
  to: string;
  name: string;
  url: string;
}): Email {
  const greeting = name ? `Hi ${escapeHtml(name)}, we` : "We";
  return {
    to,
    subject: `Reset your ${siteConfig.name} password`,
    html: layout({
      heading: "Reset your password",
      body: `${greeting} received a request to reset your password. Choose a new one using the button below.`,
      action: "Reset password",
      url,
      footer:
        "This link expires in 30 minutes and can be used once. If you didn't ask for a reset, your password is unchanged and you can ignore this email.",
    }),
    text: `Reset your ${siteConfig.name} password:\n${url}\n\nThis link expires in 30 minutes. If you didn't ask for a reset, ignore this email.`,
  };
}

export function passwordChangedEmail({
  to,
  name,
}: {
  to: string;
  name: string;
}): Email {
  const greeting = name ? `Hi ${escapeHtml(name)}, the` : "The";
  const url = `${env.BETTER_AUTH_URL}${routes.forgotPassword}`;
  return {
    to,
    subject: `Your ${siteConfig.name} password was changed`,
    html: layout({
      heading: "Your password was changed",
      body: `${greeting} password for your account was just changed and other devices were signed out.`,
      action: "Secure my account",
      url,
      footer:
        "If this was you, no action is needed. If not, reset your password now.",
    }),
    text: `The password for your ${siteConfig.name} account was just changed. If this wasn't you, reset it now: ${url}`,
  };
}

