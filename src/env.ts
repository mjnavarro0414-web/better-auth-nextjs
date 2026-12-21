import { z } from "zod";

/**
 * Server-side environment variables, validated once at startup.
 * Never import this file from a Client Component.
 */

const emptyToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

const optionalString = z.preprocess(emptyToUndefined, z.string().optional());

const envSchema = z
  .object({
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),

    DATABASE_URL: z.url(),

    BETTER_AUTH_SECRET: z
      .string()
      .min(
        32,
        "Must be at least 32 characters. Generate one with: openssl rand -base64 32",
      ),
    BETTER_AUTH_URL: z.url(),

    // Optional separate backend (lib/api.ts). It is called with a short-lived
    // Better Auth JWT whose audience is AUTH_AUDIENCE.
    API_URL: z.preprocess(emptyToUndefined, z.url().default("http://localhost:8080")),
    AUTH_AUDIENCE: z.preprocess(emptyToUndefined, z.string().default("api")),

    RESEND_API_KEY: optionalString,
    EMAIL_FROM: z.preprocess(
      emptyToUndefined,
      z.string().default("Acme <onboarding@resend.dev>"),
    ),

    GITHUB_CLIENT_ID: optionalString,
    GITHUB_CLIENT_SECRET: optionalString,
    GOOGLE_CLIENT_ID: optionalString,
    GOOGLE_CLIENT_SECRET: optionalString,

    TURNSTILE_SECRET_KEY: optionalString,
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV === "production" && !env.RESEND_API_KEY) {
      ctx.addIssue({
        code: "custom",
        path: ["RESEND_API_KEY"],
        message:
          "Required in production, otherwise verification and reset emails are never sent",
      });
    }

    const pairs = [
      ["GITHUB_CLIENT_ID", "GITHUB_CLIENT_SECRET"],
      ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"],
    ] as const;

    for (const [id, secret] of pairs) {
      if (Boolean(env[id]) !== Boolean(env[secret])) {
        ctx.addIssue({
          code: "custom",
          path: [env[id] ? secret : id],
          message: `${id} and ${secret} must be set together`,
        });
      }
    }
  });

export type Env = z.infer<typeof envSchema>;

function parseEnv(): Env {
  if (process.env.SKIP_ENV_VALIDATION === "true") {
    return process.env as unknown as Env;
  }

  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    console.error(
      "❌ Invalid environment variables:\n" + z.prettifyError(result.error),
    );
    throw new Error("Invalid environment variables");
  }

  return result.data;
}

export const env = parseEnv();
