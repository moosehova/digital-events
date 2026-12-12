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
      requireEmailVerification: false,
    },
    advanced: {
      ipAddress: {
        ipAddressHeaders: ["cf-connecting-ip"],
      },
    },
  });
}
