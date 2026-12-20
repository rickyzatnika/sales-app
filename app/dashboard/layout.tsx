import { Suspense, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";

import { logout } from "@/app/actions/auth";
import { requireProfile } from "@/lib/auth";

async function DashboardShell({ children }: { children: ReactNode }) {
  const { profile } = await requireProfile();
  const isLeader = profile.role === "leader";

  return (
    <div className="flex min-h-full flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-5">
          <div className="flex items-center justify-between gap-3 py-3">
            <Link href="/dashboard" className="shrink-0">
              <Image
                src="/logo-xl-home.png"
                alt="XL HOME"
                width={140}
                height={42}
                className="h-9 w-auto"
                priority
              />
            </Link>
            <form action={logout} className="flex shrink-0 items-center gap-2">
              <span className="hidden text-sm text-slate-600 sm:inline">
                {profile.full_name}
              </span>
              <button
                type="submit"
                className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium hover:bg-slate-50 sm:px-3 sm:text-sm"
              >
                Keluar
              </button>
            </form>
          </div>
          <nav className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-3 text-sm [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:gap-2 sm:px-0 [&::-webkit-scrollbar]:hidden">
            <Link
              href="/dashboard"
              className="shrink-0 rounded-lg px-3 py-2 font-medium text-slate-700 hover:bg-slate-100 hover:text-blue-700"
            >
              Prospek
            </Link>
            {isLeader ? (
              <>
                <Link
                  href="/dashboard/admin"
                  className="shrink-0 rounded-lg px-3 py-2 font-medium text-slate-700 hover:bg-slate-100 hover:text-blue-700"
                >
                  Ringkasan tim
                </Link>
                <Link
                  href="/dashboard/admin/sales"
                  className="shrink-0 rounded-lg px-3 py-2 font-medium text-slate-700 hover:bg-slate-100 hover:text-blue-700"
                >
                  Sales
                </Link>
                <Link
                  href="/dashboard/admin/packages"
                  className="shrink-0 rounded-lg px-3 py-2 font-medium text-slate-700 hover:bg-slate-100 hover:text-blue-700"
                >
                  Paket
                </Link>
                <Link
                  href="/dashboard/admin/qr"
                  className="shrink-0 rounded-lg px-3 py-2 font-medium text-slate-700 hover:bg-slate-100 hover:text-blue-700"
                >
                  QR Code
                </Link>
              </>
            ) : null}
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-5 sm:py-8">
        {children}
      </main>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: LayoutProps<"/dashboard">) {
  return (
    <Suspense fallback={<p className="p-8 text-slate-500">Memuat dashboard...</p>}>
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}
