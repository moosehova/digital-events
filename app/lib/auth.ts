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
  const baseURL = process.env.BETTER_AUTH_URL || "https://digitalevents.pwhost.cc";
  const trustedOrigins = (process.env.BETTER_AUTH_TRUSTED_ORIGINS || baseURL)
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  // Neon HTTP is stateless and safe for Workers request lifecycles.
  // Better Auth's Cloudflare guide advises against keeping TCP pools alive
  // across requests, even when using Hyperdrive.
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
