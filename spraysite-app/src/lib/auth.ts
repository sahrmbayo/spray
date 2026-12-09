import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import {
  SESSION_COOKIE,
  readSession,
  sessionCookieOptions,
  signSession,
  type SessionPayload,
} from "@/lib/session";

export async function getSession() {
  const cookieStore = await cookies();
  return readSession(cookieStore.get(SESSION_COOKIE)?.value);
}

export async function setSession(payload: SessionPayload) {
  const token = await signSession(payload);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, sessionCookieOptions());
}

export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function requireOwner() {
  const session = await getSession();
  if (!session || session.role !== "OWNER" || !session.businessId) {
    redirect("/admin/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    include: { business: true },
  });

  if (
    !user ||
    user.role !== "OWNER" ||
    !user.business ||
    user.businessId !== session.businessId
  ) {
    redirect("/admin/clear-session");
  }

  if (!user.business.isActive) {
    redirect("/admin/clear-session?notice=inactive");
  }

  return { session, user, business: user.business };
}

export async function requireSuperAdmin() {
  const session = await getSession();
  if (!session || session.role !== "SUPER_ADMIN" || session.businessId) {
    redirect("/super/login");
  }

  const user = await prisma.user.findUnique({ where: { id: session.userId } });
  if (!user || user.role !== "SUPER_ADMIN" || user.businessId) {
    redirect("/super/clear-session");
  }

  return { session, user };
}
