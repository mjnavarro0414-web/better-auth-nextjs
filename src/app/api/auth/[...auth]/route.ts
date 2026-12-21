import { toNextJsHandler } from "better-auth/next-js";

import { auth } from "@/lib/authentication/auth";

// Serves the links in verification and reset emails, OAuth callbacks and
// sign-out. Credential endpoints are disabled in lib/auth.ts (server actions
// handle them).
export const { GET, POST } = toNextJsHandler(auth);
