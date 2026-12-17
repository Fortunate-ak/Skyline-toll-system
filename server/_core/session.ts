import { parse as parseCookieHeader } from "cookie";
import { SignJWT, jwtVerify } from "jose";
import type { Request } from "express";
import { COOKIE_NAME } from "@shared/const";
import { getUserById } from "../db";
import { ENV } from "./env";

export const DEFAULT_SESSION_DURATION_MS = 8 * 60 * 60 * 1000;
export const REMEMBERED_SESSION_DURATION_MS = 30 * 24 * 60 * 60 * 1000;

function getSessionSecret(): Uint8Array {
  const secret = new TextEncoder().encode(ENV.cookieSecret);
  if (secret.byteLength < 32) {
    throw new Error("JWT_SECRET must be set to at least 32 bytes.");
  }
  return secret;
}

export async function createSessionToken(
  userId: number,
  expiresInMs: number
): Promise<string> {
  const nowSeconds = Math.floor(Date.now() / 1000);
  const expirationSeconds = nowSeconds + Math.floor(expiresInMs / 1000);

  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(String(userId))
    .setIssuedAt(nowSeconds)
    .setExpirationTime(expirationSeconds)
    .sign(getSessionSecret());
}

export async function verifySessionToken(
  cookieValue: string
): Promise<number | null> {
  const secret = getSessionSecret();
  try {
    const { payload } = await jwtVerify(cookieValue, secret, {
      algorithms: ["HS256"],
    });
    const userId = Number(payload.sub);
    return Number.isSafeInteger(userId) && userId > 0 ? userId : null;
  } catch {
    return null;
  }
}

export async function authenticateRequest(req: Request) {
  const cookies = parseCookieHeader(req.headers.cookie ?? "");
  const sessionCookie = cookies[COOKIE_NAME];
  if (!sessionCookie) return null;

  const userId = await verifySessionToken(sessionCookie);
  if (userId === null) return null;

  return (await getUserById(userId)) ?? null;
}
