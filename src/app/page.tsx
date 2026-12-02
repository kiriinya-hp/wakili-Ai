import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Building2,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  FileSignature,
  Scale,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import {
  KENYA_PRECEDENTS,
  LEGAL_AID_INSTITUTIONS,
  LSK_SENIOR_COUNSEL,
  OFFICIAL_PORTALS,
} from "@/data/kenya-legal-data";
import { KENYA_STATUTES } from "@/data/kenya-statutes";
import { getConstitutionCountries } from "@/lib/constitution-search";

const PILLARS = [
  {
    href: "/research",
    title: "Grounded Constitutional AI & Case Law",
    badge: "6 EAC Constitutions Saved",
    description:
      "Search and cite exact verbatim Articles from the Constitution of Kenya 2010 and 5 EAC partner Constitutions, plus verified Supreme Court / Court of Appeal holdings.",
    icon: BookOpen,
    cta: "Launch Research & Constitutions",
  },
  {
    href: "/drafting",
    title: "AI Document & Pleading Studio",
    badge: "CTS E-Filing Ready",
    description:
      "Prepare structured Kenyan court pleading skeletons, demand letters, and conveyancing outlines—or audit drafts against Kenyan compliance checks.",
    icon: FileSignature,
    cta: "Open Drafting Studio",
  },
  {
    href: "/advocates",
    title: "Real LSK Roll & Legal Aid Directory",
    badge: "Official LSK & Legal Aid",
    description:
      "Browse the official 120-member LSK Senior Counsel Roll, verified public legal aid bodies (NLAS, Kituo Cha Sheria, FIDA Kenya), or register your verified LSK profile.",
    icon: Users,
    cta: "Open Advocate Directory",
  },
  {
    href: "/diary",
    title: "Case Diary & Judiciary Portal Links",
    badge: "Causelist & CTS Sync",
    description:
      "Manage your firm's real court dates, generate plain-language Client Portal summaries, and jump straight to Judiciary Daily Causelists and eCitizen e-Filing.",
    icon: CalendarClock,
    cta: "Open Case Diary",
  },
];

export default function HomePage() {
  const constitutionCountries = getConstitutionCountries();
  const totalArticles = constitutionCountries.reduce((acc, c) => acc + c.articleCount, 0);
  const activeScCount = LSK_SENIOR_COUNSEL.filter(
    (s) => s.status.toLowerCase() !== "deceased"
  ).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:py-12 space-y-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-10 shadow-sm">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--accent-soft)] px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Verified Kenyan &amp; East African Legal Intelligence</span>
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-[var(--foreground)] sm:text-5xl leading-tight">
              AI legal workspace grounded in{" "}
              <span className="text-[var(--accent)]">real Constitutions</span> &amp; verified law.
            </h1>

            <p className="max-w-2xl text-base sm:text-lg text-[var(--foreground-muted)]">
              WakiliAI indexes the complete official Constitutions of Kenya (2010) and all 5 EAC
              partner states verbatim, connects directly to official LSK &amp; Judiciary portals,
              and surfaces real verified Senior Counsel and public legal aid institutions.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/research"
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-[var(--accent-strong)] no-underline"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span>Research Constitutions &amp; Law</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/advocates"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-5 py-3 text-sm font-bold text-[var(--foreground)] hover:border-[var(--accent)] no-underline"
              >
                <Users className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                <span>LSK Senior Counsel &amp; Legal Aid</span>
              </Link>
              <Link
                href="/drafting"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-5 py-3 text-sm font-bold text-[var(--foreground)] hover:border-[var(--accent)] no-underline"
              >
                <FileSignature className="h-4 w-4 text-[var(--gold)]" aria-hidden="true" />
                <span>Draft or Audit Document</span>
              </Link>
            </div>
          </div>

          {/* Verified Corpus Snapshot */}
          <div className="lg:col-span-5 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <div className="flex items-center gap-2 font-bold text-sm text-[var(--foreground)]">
                <Scale className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                <span>Saved Official Legal Corpus</span>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent)]">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                100% Grounded
              </span>
            </div>

            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3">
                <dt className="text-xs text-[var(--foreground-muted)]">Saved Constitutions</dt>
                <dd className="mt-1 text-xl font-extrabold text-[var(--foreground)]">
                  {constitutionCountries.length} EAC States
                </dd>
                <p className="text-[11px] text-[var(--foreground-muted)]">
                  {totalArticles.toLocaleString()} verbatim articles saved
                </p>
              </div>
              <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3">
                <dt className="text-xs text-[var(--foreground-muted)]">LSK Senior Counsel</dt>
                <dd className="mt-1 text-xl font-extrabold text-[var(--foreground)]">
                  {LSK_SENIOR_COUNSEL.length} Roll Entries
                </dd>
                <p className="text-[11px] text-[var(--foreground-muted)]">
                  {activeScCount} living / active on LSK roll
                </p>
              </div>
              <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3">
                <dt className="text-xs text-[var(--foreground-muted)]">Public Legal Aid</dt>
                <dd className="mt-1 text-xl font-extrabold text-[var(--foreground)]">
                  {LEGAL_AID_INSTITUTIONS.length} Verified
                </dd>
                <p className="text-[11px] text-[var(--foreground-muted)]">
                  NLAS, Kituo Cha Sheria, FIDA
                </p>
              </div>
              <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3">
                <dt className="text-xs text-[var(--foreground-muted)]">Statutes &amp; Precedents</dt>
                <dd className="mt-1 text-xl font-extrabold text-[var(--accent)]">
                  {KENYA_STATUTES.length} Acts • {KENYA_PRECEDENTS.length} Cases
                </dd>
                <p className="text-[11px] text-[var(--foreground-muted)]">
                  Court limits, deadlines &amp; eKLR
                </p>
              </div>
            </dl>

            <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3 text-xs text-[var(--foreground-muted)] flex items-start gap-2.5">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--accent)] mt-0.5" aria-hidden="true" />
              <span>
                Zero fictional advocates or invented citations. Every constitutional quote comes
                verbatim from saved official Constitutions.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Four Core Workflows */}
      <section aria-labelledby="pillars-heading" className="space-y-5">
        <div>
          <h2 id="pillars-heading" className="text-2xl font-bold text-[var(--foreground)]">
            Workspace &amp; Public Legal Directory
          </h2>
          <p className="text-sm text-[var(--foreground-muted)]">
            Built for Advocates of the High Court of Kenya and citizens seeking verified legal information.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <article
                key={pillar.href}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm transition hover:border-[var(--accent)]"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="rounded-full border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 py-1 text-xs font-semibold text-[var(--foreground-muted)]">
                      {pillar.badge}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-[var(--foreground)]">{pillar.title}</h3>
                  <p className="text-sm text-[var(--foreground-muted)]">{pillar.description}</p>
                </div>

                <div className="pt-5">
                  <Link
                    href={pillar.href}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--accent)] hover:underline no-underline"
                  >
                    <span>{pillar.cta}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Official Kenyan Legal & Judiciary Portals */}
      <section
        aria-labelledby="portals-heading"
        className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 space-y-5"
      >
        <div className="flex items-center gap-2.5">
          <Building2 className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
          <h2 id="portals-heading" className="text-xl font-bold text-[var(--foreground)]">
            Official Kenyan Judiciary, LSK &amp; Kenya Law Portals
          </h2>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {OFFICIAL_PORTALS.map((portal) => (
            <a
              key={portal.url}
              href={portal.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-4 no-underline hover:border-[var(--accent)]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-[var(--foreground)]">{portal.name}</span>
                <ExternalLink className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
              </div>
              <p className="text-xs text-[var(--foreground-muted)]">{portal.description}</p>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
