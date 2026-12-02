"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  CalendarClock,
  FileSignature,
  Scale,
  Users,
} from "lucide-react";

const MOBILE_TABS = [
  { href: "/", label: "Home", icon: Scale },
  { href: "/advocates", label: "Advocates", icon: Users },
  { href: "/research", label: "Research", icon: BookOpen },
  { href: "/drafting", label: "Drafting", icon: FileSignature },
  { href: "/diary", label: "Diary", icon: CalendarClock },
];

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile navigation"
      className="mobile-bottom-nav md:hidden fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-md"
    >
      <ul className="grid grid-cols-5 items-stretch">
        {MOBILE_TABS.map((item) => {
          const Icon = item.icon;
          const isCurrent =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isCurrent ? "page" : undefined}
                className={`flex min-h-[56px] flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[11px] font-semibold no-underline ${
                  isCurrent
                    ? "text-[var(--accent)] bg-[var(--accent-soft)]"
                    : "text-[var(--foreground-muted)]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
