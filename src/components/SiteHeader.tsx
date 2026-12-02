"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  CalendarClock,
  FileSignature,
  Menu,
  Scale,
  Users,
  X,
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

const NAV_ITEMS = [
  { href: "/", label: "Overview", icon: Scale },
  { href: "/advocates", label: "Find an Advocate", icon: Users },
  { href: "/research", label: "AI Research", icon: BookOpen },
  { href: "/drafting", label: "Drafting & Review", icon: FileSignature },
  { href: "/diary", label: "Case Diary & Portal", icon: CalendarClock },
];

export function SiteHeader() {
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const [isWide, setIsWide] = useState(true);
  const [isOpen, setIsOpen] = useState(false);

  // Sync native popover state cleanly with ResizeObserver (modern-web-guidance: navbar)
  useEffect(() => {
    const header = headerRef.current;
    const inner = innerRef.current;
    const menu = menuRef.current;
    if (!header || !inner || !menu) return;

    let lastWidth = header.getBoundingClientRect().width;
    let wideState = true;

    const measure = () => {
      const wasPopoverOpen = !wideState && menu.matches(":popover-open");
      header.classList.add("is-measuring", "is-wide");
      menu.removeAttribute("popover");
      const fits = inner.scrollWidth <= inner.clientWidth + 2;
      wideState = fits;
      setIsWide(fits);

      if (!fits) {
        header.classList.remove("is-wide");
        menu.setAttribute("popover", "auto");
        if (wasPopoverOpen) {
          try {
            menu.showPopover();
          } catch {
            // ignore if not supported
          }
        }
      }
      requestAnimationFrame(() => header.classList.remove("is-measuring"));
    };

    const onToggle = (e: Event) => {
      const ev = e as ToggleEvent;
      setIsOpen(ev.newState === "open");
    };

    menu.addEventListener("toggle", onToggle);
    measure();

    const ro = new ResizeObserver((entries) => {
      const newWidth = entries[0]?.contentRect.width ?? lastWidth;
      if (wideState || newWidth > lastWidth) {
        measure();
      }
      lastWidth = newWidth;
    });
    ro.observe(header);
    ro.observe(menu);

    return () => {
      menu.removeEventListener("toggle", onToggle);
      ro.disconnect();
    };
  }, []);

  const closeMenuIfNarrow = () => {
    const menu = menuRef.current;
    if (!isWide && menu) {
      try {
        menu.hidePopover();
      } catch {
        setIsOpen(false);
      }
    }
  };

  return (
    <header ref={headerRef} className={`site-header ${isWide ? "is-wide" : ""}`}>
      <div ref={innerRef} className="header-inner">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight no-underline text-[var(--foreground)]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/wakili-shield.png"
            alt=""
            width={36}
            height={36}
            className="h-9 w-9 rounded-lg object-cover border border-[var(--border)] shadow-sm"
          />
          <span>
            Wakili<span className="text-[var(--accent)]">AI</span>
            <span className="ml-2 hidden sm:inline-block rounded-full border border-[var(--border)] bg-[var(--surface-muted)] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--foreground-muted)]">
              Kenya &amp; EAC
            </span>
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <nav className="site-nav" aria-label="Primary">
            <button
              className="menu-button"
              type="button"
              popoverTarget="site-menu"
              popoverTargetAction="toggle"
              aria-controls="site-menu"
              aria-expanded={isOpen}
            >
              {isOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
              <span>Menu</span>
            </button>

            <ul id="site-menu" ref={menuRef} className="site-menu">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isCurrent =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="nav-link"
                      aria-current={isCurrent ? "page" : undefined}
                      onClick={closeMenuIfNarrow}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </div>
    </header>
  );
}
