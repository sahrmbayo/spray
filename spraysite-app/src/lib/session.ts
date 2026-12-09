import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "spraysite_session";

const MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

export type SessionRole = "SUPER_ADMIN" | "OWNER";

export type SessionPayload = {
  userId: string;
  role: SessionRole;
  businessId: string | null;
};

function secretKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) return null;
  return new TextEncoder().encode(secret);
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  };
}

export async function signSession(payload: SessionPayload) {
  const key = secretKey();
  if (!key) {
    throw new Error("SESSION_SECRET must be set to at least 32 characters.");
  }

  return new SignJWT({
    role: payload.role,
    businessId: payload.businessId,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.userId)
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE_SECONDS}s`)
    .sign(key);
}

export async function readSession(
  token: string | undefined | null,
): Promise<SessionPayload | null> {
  if (!token) return null;
  const key = secretKey();
  if (!key) return null;

  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
    const role = payload.role;
    const userId = payload.sub;
    if ((role !== "SUPER_ADMIN" && role !== "OWNER") || !userId) return null;

    const businessId =
      typeof payload.businessId === "string" ? payload.businessId : null;

    if (role === "OWNER" && !businessId) return null;
    if (role === "SUPER_ADMIN" && businessId) return null;

    return { userId, role, businessId };
  } catch {
    return null;
  }
}
