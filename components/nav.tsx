"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", index: "01" },
  { href: "/tasks", label: "Tugas", index: "02" },
  { href: "/projects", label: "Proyek", index: "03" },
  { href: "/settings", label: "Pengaturan", index: "04" },
] as const;

export function Nav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <ul className="space-y-1">
      {NAV_ITEMS.map((item) => {
        const active =
          pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <li key={item.href}>
            <Link
              href={item.href}
              className="nav-row"
              data-active={active}
              aria-current={active ? "page" : undefined}
              onClick={onNavigate}
            >
              <span className="index-numeral w-5">{item.index}</span>
              <span className="text-sm font-medium">{item.label}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
