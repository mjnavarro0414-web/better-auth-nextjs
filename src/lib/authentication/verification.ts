/**
 * Whether people must confirm their email address before they can sign in.
 *
 * On: a new account gets no session until its owner clicks the link sent to their address, and
 * an unverified user who tries to sign in is sent a fresh link. Without it, anyone could sign up
 * with someone else's email and act under that identity.
 *
 * Needs RESEND_API_KEY and an EMAIL_FROM on a domain verified in Resend, or the emails never
 * arrive (in development without a key they are printed to the server console instead).
 */
export const EMAIL_VERIFICATION_REQUIRED = true;
