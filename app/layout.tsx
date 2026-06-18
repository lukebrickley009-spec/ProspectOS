import type { Metadata } from "next";
import Link from "next/link";
import { ReactNode } from "react";
import { MobileNav, SidebarNav } from "@/components/NavLinks";
import "./globals.css";

export const metadata: Metadata = {
  title: "ProspectOS",
  description: "A personal prospecting operating system for local AI automation outreach."
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-surface text-ink">
        <div className="flex min-h-screen">
          <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-line bg-[#111316] px-4 py-5 md:block">
            <Link href="/" className="mb-8 flex items-center gap-3 px-2">
              <span className="grid h-9 w-9 place-items-center rounded-md bg-brand text-sm font-black text-zinc-950">PO</span>
              <div>
                <div className="font-semibold">ProspectOS</div>
                <div className="text-xs text-muted">Local AI pipeline</div>
              </div>
            </Link>
            <SidebarNav />
          </aside>
          <div className="flex min-h-screen flex-1 flex-col md:pl-64">
            <header className="sticky top-0 z-20 border-b border-line bg-surface/90 px-4 py-3 backdrop-blur md:hidden">
              <div className="mb-3 flex items-center justify-between">
                <Link href="/" className="font-semibold">ProspectOS</Link>
                <span className="text-xs text-muted">Solo operator</span>
              </div>
              <MobileNav />
            </header>
            <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
          </div>
        </div>
      </body>
    </html>
  );
}
