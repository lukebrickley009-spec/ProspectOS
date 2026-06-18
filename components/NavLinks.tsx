"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export const navItems: [string, string][] = [
  ["Dashboard", "/"],
  ["Prospects", "/prospects"],
  ["Discovery", "/discovery"],
  ["Follow-Ups", "/follow-ups"],
  ["Tasks", "/tasks"],
  ["Pipeline", "/pipeline"],
  ["Settings", "/settings"]
];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function SidebarNav() {
  const pathname = usePathname();
  return (
    <nav className="space-y-1">
      {navItems.map(([label, href]) => (
        <Link
          key={href}
          href={href}
          aria-current={isActive(pathname, href) ? "page" : undefined}
          className={`block rounded-md px-3 py-2 text-sm transition ${
            isActive(pathname, href) ? "bg-zinc-800 font-medium text-white" : "text-zinc-300 hover:bg-zinc-800/60 hover:text-white"
          }`}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}

export function MobileNav() {
  const pathname = usePathname();
  return (
    <nav className="flex gap-2 overflow-x-auto pb-1">
      {navItems.map(([label, href]) => (
        <Link
          key={href}
          href={href}
          aria-current={isActive(pathname, href) ? "page" : undefined}
          className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs ${
            isActive(pathname, href) ? "bg-brand text-zinc-950" : "bg-zinc-800 text-zinc-200"
          }`}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
