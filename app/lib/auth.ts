import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { authSchema } from "./auth-schema";

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

export function createAuth() {
  const databaseUrl = requiredEnv("DATABASE_URL");
  const secret = requiredEnv("BETTER_AUTH_SECRET");
  const baseURL = process.env.BETTER_AUTH_URL || "https://digital-events.moosehova.workers.dev";
  const adminEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const trustedOrigins = (process.env.BETTER_AUTH_TRUSTED_ORIGINS || baseURL)
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  const client = neon(databaseUrl);
  const db = drizzle(client, { schema: authSchema });

  return betterAuth({
    appName: "Digital Events",
    baseURL,
    secret,
    trustedOrigins,
    database: drizzleAdapter(db, {
      provider: "pg",
      schema: authSchema,
    }),
    user: {
      additionalFields: {
        role: { type: "string", required: false, defaultValue: "user", input: false },
      },
    },
    databaseHooks: {
      user: {
        create: {
          before: async (newUser) => ({
            data: {
              ...newUser,
              role:
                adminEmail && newUser.email.toLowerCase() === adminEmail
                  ? "admin"
                  : "user",
            },
          }),
        },
      },
    },
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
    },
    emailVerification: {
      sendOnSignUp: true,
      autoSignInAfterVerification: true,
      sendVerificationEmail: async ({ user, url }) => {
        const apiKey = process.env.RESEND_API_KEY;
        const from = process.env.CONTACT_FROM_EMAIL;
        if (!apiKey || !from) {
          console.error("Verification email is not configured. Set RESEND_API_KEY and CONTACT_FROM_EMAIL.");
          return;
        }
        const response = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            from,
            to: [user.email],
            subject: "Verify your Digital Events account",
            html: `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;color:#2d1431"><h2 style="color:#5b2160">Confirm your email</h2><p>Click the button below to verify your email and sign in to Digital Events.</p><p style="margin:28px 0"><a href="${url}" style="background:#512653;color:#fff;padding:12px 24px;border-radius:10px;text-decoration:none;font-weight:600">Verify my email</a></p><p style="color:#8e7a80;font-size:13px">If the button doesn't work, copy and paste this link: ${url}</p></div>`,
          }),
        });
        if (!response.ok) {
          console.error("Verification email send failed:", response.status, await response.text());
        }
      },
    },
    advanced: {
      ipAddress: {
        ipAddressHeaders: ["cf-connecting-ip"],
      },
    },
  });
}
