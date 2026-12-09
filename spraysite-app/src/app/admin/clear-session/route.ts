import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE } from "@/lib/session";

export async function GET(request: Request) {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
  const notice = new URL(request.url).searchParams.get("notice");
  redirect(notice === "inactive" ? "/admin/login?notice=inactive" : "/admin/login");
}
