import { auth, clerkClient } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

function parseAdminEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdminEmail(email?: string | null): boolean {
  if (!email) {
    return false;
  }

  return parseAdminEmails().includes(email.toLowerCase());
}

export async function getCurrentUserEmail(): Promise<string | null> {
  const { userId } = await auth();
  if (!userId) {
    return null;
  }

  const client = await clerkClient();
  const user = await client.users.getUser(userId);
  return user.primaryEmailAddress?.emailAddress ?? null;
}

export async function isCurrentUserAdmin(): Promise<boolean> {
  const email = await getCurrentUserEmail();
  return isAdminEmail(email);
}

/** Server-component guard: redirects non-admins away. For API routes, check `isCurrentUserAdmin()` directly and return a 403 instead. */
export async function requireAdmin(): Promise<void> {
  const allowed = await isCurrentUserAdmin();
  if (!allowed) {
    redirect("/");
  }
}
