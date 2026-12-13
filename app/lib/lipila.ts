// Server-only client for Lipila (docs.lipila.io): Zambian mobile-money/card collections.
// Never import this from client code — LIPILA_API_KEY must never reach the browser.

function baseUrl(): string {
  return process.env.LIPILA_ENV === "production" ? "https://blz.lipila.io" : "https://api.lipila.dev";
}

function apiKey(): string {
  const key = process.env.LIPILA_API_KEY;
  if (!key) throw new Error("LIPILA_API_KEY is not configured.");
  return key;
}

export type LipilaCollectionResult = {
  referenceId: string;
  identifier?: string;
  status: string;
  amount: number;
  currency: string;
  cardRedirectionUrl?: string | null;
  message?: string;
};

export async function initiateMobileMoneyCollection(params: {
  referenceId: string;
  amountZmw: number;
  phone: string;
  narration: string;
  email?: string;
  callbackUrl: string;
}): Promise<LipilaCollectionResult> {
  const response = await fetch(`${baseUrl()}/api/v1/collections/mobile-money`, {
    method: "POST",
    headers: {
      accept: "application/json",
      "Content-Type": "application/json",
      "x-api-key": apiKey(),
      callbackUrl: params.callbackUrl,
    },
    body: JSON.stringify({
      referenceId: params.referenceId,
      amount: params.amountZmw,
      narration: params.narration,
      accountNumber: params.phone,
      currency: "ZMW",
      email: params.email,
    }),
  });
  const data = (await response.json()) as LipilaCollectionResult;
  if (!response.ok) throw new Error(`Lipila mobile money collection failed: ${response.status} ${JSON.stringify(data)}`);
  return data;
}

export async function initiateCardCollection(params: {
  referenceId: string;
  amountZmw: number;
  narration: string;
  callbackUrl: string;
  backUrl: string;
  customer: { firstName: string; lastName: string; phone: string; email: string; city: string; country: string; address: string; zip: string };
}): Promise<LipilaCollectionResult> {
  const response = await fetch(`${baseUrl()}/api/v1/collections/card`, {
    method: "POST",
    headers: {
      accept: "application/json",
      "Content-Type": "application/json",
      "x-api-key": apiKey(),
      callbackUrl: params.callbackUrl,
    },
    body: JSON.stringify({
      customerInfo: {
        firstName: params.customer.firstName,
        lastName: params.customer.lastName,
        phoneNumber: params.customer.phone,
        city: params.customer.city,
        country: params.customer.country,
        address: params.customer.address,
        email: params.customer.email,
        zip: params.customer.zip,
      },
      collectionRequest: {
        referenceId: params.referenceId,
        amount: params.amountZmw,
        narration: params.narration,
        accountNumber: params.customer.email,
        currency: "ZMW",
        backUrl: params.backUrl,
        referenceData: params.narration,
      },
    }),
  });
  const data = (await response.json()) as LipilaCollectionResult;
  if (!response.ok) throw new Error(`Lipila card collection failed: ${response.status} ${JSON.stringify(data)}`);
  return data;
}

export async function checkCollectionStatus(referenceId: string): Promise<LipilaCollectionResult> {
  const response = await fetch(`${baseUrl()}/api/v1/collections/check-status?referenceId=${encodeURIComponent(referenceId)}`, {
    headers: { accept: "application/json", "x-api-key": apiKey() },
  });
  const data = (await response.json()) as LipilaCollectionResult;
  if (!response.ok) throw new Error(`Lipila status check failed: ${response.status} ${JSON.stringify(data)}`);
  return data;
}

// Standard Webhooks verification, per docs.lipila.io/docs/security/webhook-security.html.
export async function verifyLipilaWebhook(headers: { id: string | null; timestamp: string | null; signature: string | null }, rawBody: string): Promise<boolean> {
  const secret = process.env.LIPILA_WEBHOOK_SECRET;
  if (!secret) throw new Error("LIPILA_WEBHOOK_SECRET is not configured.");
  if (!headers.id || !headers.timestamp || !headers.signature) return false;

  const timestamp = Number(headers.timestamp);
  if (!Number.isFinite(timestamp)) return false;
  const ageSeconds = Math.abs(Date.now() / 1000 - timestamp);
  if (ageSeconds > 300) return false;

  const signedPayload = `${headers.id}.${headers.timestamp}.${rawBody}`;
  const keyBytes = Uint8Array.from(atob(secret), (c) => c.charCodeAt(0));
  const cryptoKey = await crypto.subtle.importKey("raw", keyBytes, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signatureBytes = await crypto.subtle.sign("HMAC", cryptoKey, new TextEncoder().encode(signedPayload));
  const expected = `v1,${btoa(String.fromCharCode(...new Uint8Array(signatureBytes)))}`;

  const candidates = headers.signature.split(" ").map((s) => s.trim()).filter(Boolean);
  return candidates.some((candidate) => timingSafeEqual(candidate, expected));
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
