import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Building2,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  FileSignature,
  Gavel,
  Scale,
  ShieldCheck,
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
    code: "01 / LEGAL OPINION BENCH",
    title: "Grounded Constitutional & Statutory AI",
    badge: "6 EAC Constitutions • 15 Statutes",
    description:
      "Ask any Kenyan or East African legal question and receive a structured Counsel Opinion with verbatim Constitutional Articles, statutory deadlines, forum routing, and step-by-step legal solutions.",
    icon: BookOpen,
    cta: "Open Legal Opinion Desk",
  },
  {
    href: "/drafting",
    code: "02 / PLEADING & DEED STUDIO",
    title: "Court Pleading & Compliance Studio",
    badge: "CTS E-Filing Ready",
    description:
      "Generate formal Kenyan court pleading skeletons and LSK-style agreements, or audit pasted drafts for Cap. 23 s. 3(3), Cap. 302 LCB consent, Evidence Act s. 106B, and Data Protection compliance.",
    icon: FileSignature,
    cta: "Open Drafting Bench",
  },
  {
    href: "/advocates",
    code: "03 / STATUTORY ROLL REGISTRY",
    title: "Official LSK Senior Counsel & Legal Aid",
    badge: "120 SC Roll • NLAS • FIDA • Kituo",
    description:
      "Search the official 120-member Law Society of Kenya Senior Counsel Roll, reach verified statutory & public legal aid offices nationwide, or register a verified LSK Advocate profile.",
    icon: Users,
    cta: "Inspect Official Registry",
  },
  {
    href: "/diary",
    code: "04 / JUDICIAL DOCKET BOARD",
    title: "Case Diary & Client Portal",
    badge: "Causelist & CTS Integrated",
    description:
      "Manage active court dates across all Kenyan court stations, dispatch plain-language Client Portal summaries, and launch Judiciary Daily Causelist & eCitizen CTS portals in one click.",
    icon: CalendarClock,
    cta: "Open Judicial Docket",
  },
];

export default function HomePage() {
  const constitutionCountries = getConstitutionCountries();
  const totalArticles = constitutionCountries.reduce((acc, c) => acc + c.articleCount, 0);
  const activeScCount = LSK_SENIOR_COUNSEL.filter(
    (s) => s.status.toLowerCase() !== "deceased"
  ).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:py-10 space-y-12">
      {/* Executive National Chambers Hero (Distinct Deep Emerald & Gold Design) */}
      <section className="relative overflow-hidden rounded-2xl border border-[#14533f] bg-gradient-to-br from-[#082f24] via-[#0d4636] to-[#0f1f28] p-6 sm:p-10 text-white shadow-lg">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex items-center gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/wakili-logo-card.jpg"
                alt="Wakili AI Intelligent Legal Assistant Emblem"
                width={112}
                height={84}
                className="h-20 w-auto rounded-xl border border-white/20 object-cover shadow-md"
              />
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-400/15 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-amber-200">
                <Gavel className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Kenya &amp; EAC • Intelligent Legal Assistant</span>
              </div>
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl leading-tight">
              Official AI Legal Chambers for{" "}
              <span className="text-emerald-300">Advocates</span> &amp; Citizens.
            </h1>

            <p className="max-w-2xl text-base sm:text-lg text-emerald-50/85">
              Built on {totalArticles.toLocaleString()} verbatim Articles from 6 official EAC
              Constitutions, {KENYA_STATUTES.length} verified Kenyan statutory modules,{" "}
              {KENYA_PRECEDENTS.length} controlling Superior Court precedents, and the official{" "}
              {LSK_SENIOR_COUNSEL.length}-member LSK Senior Counsel Roll.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/research"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-extrabold text-slate-950 shadow-sm hover:bg-emerald-400 no-underline"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span>Ask Legal Opinion Desk</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/advocates"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-bold text-white hover:bg-white/20 no-underline"
              >
                <Users className="h-4 w-4 text-amber-300" aria-hidden="true" />
                <span>LSK Roll &amp; Legal Aid</span>
              </Link>
              <Link
                href="/drafting"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-bold text-white hover:bg-white/20 no-underline"
              >
                <FileSignature className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                <span>Drafting Studio</span>
              </Link>
            </div>
          </div>

          {/* Chambers Seal Stats Panel */}
          <div className="lg:col-span-5 rounded-xl border border-white/15 bg-black/25 p-5 backdrop-blur-sm space-y-4">
            <div className="flex items-center justify-between border-b border-white/15 pb-3">
              <div className="flex items-center gap-2 font-bold text-sm text-white">
                <Scale className="h-4 w-4 text-amber-300" aria-hidden="true" />
                <span>Verified Statutory &amp; Roll Index</span>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-bold text-emerald-200">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Official Corpus
              </span>
            </div>

            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-lg border border-white/10 bg-white/5 p-3">
                <dt className="text-xs text-emerald-100/75">EAC Constitutions</dt>
                <dd className="mt-1 text-xl font-extrabold text-white">
                  {constitutionCountries.length} States
                </dd>
                <p className="text-[11px] text-emerald-100/75">
                  {totalArticles.toLocaleString()} verbatim articles
                </p>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/5 p-3">
                <dt className="text-xs text-emerald-100/75">LSK Senior Counsel</dt>
                <dd className="mt-1 text-xl font-extrabold text-white">
                  {LSK_SENIOR_COUNSEL.length} Roll
                </dd>
                <p className="text-[11px] text-emerald-100/75">
                  {activeScCount} living / active SC
                </p>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/5 p-3">
                <dt className="text-xs text-emerald-100/75">Kenyan Law Modules</dt>
                <dd className="mt-1 text-xl font-extrabold text-amber-300">
                  {KENYA_STATUTES.length} Acts
                </dd>
                <p className="text-[11px] text-emerald-100/75">
                  {KENYA_PRECEDENTS.length} verified cases
                </p>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/5 p-3">
                <dt className="text-xs text-emerald-100/75">Legal Aid Bodies</dt>
                <dd className="mt-1 text-xl font-extrabold text-emerald-300">
                  {LEGAL_AID_INSTITUTIONS.length} Verified
                </dd>
                <p className="text-[11px] text-emerald-100/75">
                  NLAS, Kituo, FIDA
                </p>
              </div>
            </dl>

            <div className="rounded-lg border border-amber-300/25 bg-amber-400/10 p-3 text-xs text-amber-100 flex items-start gap-2.5">
              <ShieldCheck className="h-4 w-4 shrink-0 text-amber-300 mt-0.5" aria-hidden="true" />
              <span>
                Every constitutional citation is retrieved verbatim from saved official Constitutions,
                paired with verified Kenyan statutory limits and direct Kenya Law links.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Four Distinct Chambers Workspaces */}
      <section aria-labelledby="pillars-heading" className="space-y-5">
        <div className="border-b border-[var(--border)] pb-3">
          <h2 id="pillars-heading" className="text-2xl font-extrabold text-[var(--foreground)]">
            Practice Modules &amp; Public Registry
          </h2>
          <p className="text-sm text-[var(--foreground-muted)]">
            Each module is purpose-designed for its legal workflow—from Counsel Opinions to LSK Rolls and Judicial Dockets.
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
                    <span className="font-mono text-[11px] font-bold tracking-wider text-[var(--gold)]">
                      {pillar.code}
                    </span>
                    <span className="rounded-full border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--foreground-muted)]">
                      {pillar.badge}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="text-lg font-bold text-[var(--foreground)]">{pillar.title}</h3>
                  </div>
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
        <div className="flex items-center gap-2.5 border-b border-[var(--border)] pb-3">
          <Building2 className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
          <h2 id="portals-heading" className="text-xl font-bold text-[var(--foreground)]">
            Direct Official Judiciary, LSK &amp; Kenya Law Portals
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
