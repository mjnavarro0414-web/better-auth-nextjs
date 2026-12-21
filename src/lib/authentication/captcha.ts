/**
 * Whether the sign-in and sign-up forms show Cloudflare Turnstile and wait for it before submitting.
 *
 * Off for now: the forms submit without the bot check, and the server does not load the captcha
 * plugin. To turn it back on, set this to true; it needs NEXT_PUBLIC_TURNSTILE_SITE_KEY and
 * TURNSTILE_SECRET_KEY to be set. Rate limits on both forms stay on either way.
 */
export const CAPTCHA_ENABLED = false;
