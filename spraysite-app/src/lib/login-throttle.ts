import { prisma } from "@/lib/db";

const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export async function loginIsLocked(email: string) {
  const since = new Date(Date.now() - WINDOW_MS);
  const count = await prisma.loginAttempt.count({
    where: { email: normalizeEmail(email), createdAt: { gte: since } },
  });
  return count >= MAX_ATTEMPTS;
}

export async function recordFailedLogin(email: string) {
  await prisma.loginAttempt.create({
    data: { email: normalizeEmail(email) },
  });
}

export async function clearFailedLogins(email: string) {
  await prisma.loginAttempt.deleteMany({
    where: { email: normalizeEmail(email) },
  });
}

export function waitForFailedLogin() {
  return new Promise((resolve) => setTimeout(resolve, 800));
}
