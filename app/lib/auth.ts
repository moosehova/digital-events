import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { authSchema } from "./auth-schema";
import { emailLayout, sendEmail } from "./email";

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
        const callbackURL = new URL(url).searchParams.get("callbackURL") || "";
        const isPartnerInvite = callbackURL.includes("invite=");
        const result = await sendEmail({
          to: user.email,
          subject: isPartnerInvite ? "Confirm your email to join a wedding on Digital Events" : "Verify your Digital Events account",
          html: emailLayout({
            preheader: isPartnerInvite
              ? "Confirm your email to accept your wedding invitation on Digital Events."
              : "Confirm your email to start managing your wedding on Digital Events.",
            heading: isPartnerInvite ? "You're invited to join a wedding" : "Confirm your email",
            bodyHtml: isPartnerInvite
              ? "<p>Someone has invited you to help manage their wedding on Digital Events. Confirm your email to accept the invitation and get full access to guests, invitations, payments and check-in.</p>"
              : "<p>Click the button below to verify your email and sign in to Digital Events.</p>",
            buttonLabel: "Verify my email",
            buttonUrl: url,
            footnote: "If you didn't expect this email, you can safely ignore it.",
          }),
        });
        if (!result.ok) console.error("Verification email send failed:", result.error);
      },
    },
    advanced: {
      ipAddress: {
        ipAddressHeaders: ["cf-connecting-ip"],
      },
    },
  });
}
