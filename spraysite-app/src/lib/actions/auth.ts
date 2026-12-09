"use server";

import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";
import type { ActionState } from "@/lib/action-state";
import { clearSession, requireOwner, requireSuperAdmin, setSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import {
  clearFailedLogins,
  loginIsLocked,
  normalizeEmail,
  recordFailedLogin,
  waitForFailedLogin,
} from "@/lib/login-throttle";
import { hashPassword, verifyPassword } from "@/lib/passwords";
import { accountSchema, fieldErrorsFromZod, loginSchema, ownerPasswordSchema } from "@/lib/validators";

let dummyHash: string | null = null;

async function passwordMatches(password: string, passwordHash: string | null) {
  if (!passwordHash) {
    dummyHash ??= await hashPassword("not-a-real-account-password");
    await verifyPassword(password, dummyHash);
    return false;
  }
  return verifyPassword(password, passwordHash);
}

async function login(
  _previous: ActionState,
  formData: FormData,
  expectedRole: "OWNER" | "SUPER_ADMIN",
): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { fieldErrors: fieldErrorsFromZod(parsed.error) };
  }

  const email = normalizeEmail(parsed.data.email);
  if (await loginIsLocked(email)) {
    await waitForFailedLogin();
    return {
      formError: "Too many sign-in attempts. Please wait a few minutes and try again.",
    };
  }

  const user = await prisma.user.findUnique({
    where: { email },
    include: { business: true },
  });
  const passwordOk = await passwordMatches(parsed.data.password, user?.passwordHash ?? null);
  const roleOk = user?.role === expectedRole;

  if (!user || !passwordOk || !roleOk) {
    await recordFailedLogin(email);
    await waitForFailedLogin();
    return { formError: "Email or password is incorrect." };
  }

  if (user.role === "OWNER" && (!user.businessId || !user.business?.isActive)) {
    return {
      formError: "This shop is inactive. Please contact the person who set up the site.",
    };
  }

  await clearFailedLogins(email);
  try {
    await setSession({
      userId: user.id,
      role: user.role,
      businessId: user.businessId,
    });
  } catch {
    return { formError: "Sign-in is not configured yet. Set SESSION_SECRET and try again." };
  }
  redirect(user.role === "SUPER_ADMIN" ? "/super" : "/admin");
}

export async function loginOwner(previous: ActionState, formData: FormData) {
  return login(previous, formData, "OWNER");
}

export async function loginSuper(previous: ActionState, formData: FormData) {
  return login(previous, formData, "SUPER_ADMIN");
}

export async function logoutOwner() {
  await clearSession();
  redirect("/admin/login");
}

export async function logoutSuper() {
  await clearSession();
  redirect("/super/login");
}

export async function updateSuperAdminAccount(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { user } = await requireSuperAdmin();
  const parsed = accountSchema.safeParse({
    email: formData.get("email"),
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
  });
  if (!parsed.success) {
    return { fieldErrors: fieldErrorsFromZod(parsed.error) };
  }

  const nextPassword = parsed.data.newPassword.trim();
  if (nextPassword && nextPassword.length < 8) {
    return { fieldErrors: { newPassword: "Use at least 8 characters." } };
  }

  const passwordOk = await verifyPassword(parsed.data.currentPassword, user.passwordHash);
  if (!passwordOk) {
    return { formError: "Current password is incorrect." };
  }

  try {
    await prisma.user.update({
      where: { id: user.id },
      data: {
        email: parsed.data.email,
        ...(nextPassword ? { passwordHash: await hashPassword(nextPassword) } : {}),
      },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { fieldErrors: { email: "An account with this email already exists." } };
    }
    return { formError: "The account could not be saved." };
  }

  redirect("/super/account?saved=1");
}

export async function updateOwnerPassword(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { user } = await requireOwner();
  const parsed = ownerPasswordSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
  });
  if (!parsed.success) {
    return { fieldErrors: fieldErrorsFromZod(parsed.error) };
  }

  const passwordOk = await verifyPassword(parsed.data.currentPassword, user.passwordHash);
  if (!passwordOk) {
    return { formError: "Current password is incorrect." };
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await hashPassword(parsed.data.newPassword) },
  });

  redirect("/admin/account?saved=1");
}
