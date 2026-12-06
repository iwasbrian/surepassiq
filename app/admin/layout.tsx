import type { ReactNode } from "react";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireAdmin();

  return (
    <div className="min-h-screen bg-muted/20">
      <header className="border-b border-border bg-foreground text-background">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 lg:px-6">
          <Link href="/admin" className="text-sm font-bold tracking-wide">
            SurePass IQ Admin
          </Link>
          <Link href="/" className="text-sm text-background/70 hover:text-background">
            ← Back to site
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8 lg:px-6">{children}</main>
    </div>
  );
}
