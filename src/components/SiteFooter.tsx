import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-[var(--border)] bg-[var(--surface)] pb-20 md:pb-0">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--foreground)]">
            <ShieldCheck className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            <span>WakiliAI — Nationwide Legal Intelligence &amp; Advocate Network (Kenya &amp; EAC)</span>
          </div>
          <p className="text-xs text-[var(--foreground-muted)]">
            Designed for Advocates of the High Court of Kenya, law firms, and citizens seeking verified representation across all 47 counties. AI outputs are informational aids and do not replace formal Advocate-client counsel.
          </p>
        </div>
        <div className="flex flex-wrap gap-4 text-xs font-medium text-[var(--foreground-muted)]">
          <Link href="/advocates" className="hover:text-[var(--accent)]">
            LSK Directory
          </Link>
          <Link href="/research" className="hover:text-[var(--accent)]">
            Case Law AI
          </Link>
          <Link href="/drafting" className="hover:text-[var(--accent)]">
            Drafting Studio
          </Link>
          <Link href="/diary" className="hover:text-[var(--accent)]">
            Cause List &amp; Portal
          </Link>
        </div>
      </div>
    </footer>
  );
}
