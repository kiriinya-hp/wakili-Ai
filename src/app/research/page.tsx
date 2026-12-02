"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileSignature,
  Gavel,
  Loader2,
  Scale,
  Search,
  Zap,
} from "lucide-react";
import type {
  ConstitutionArticle,
  CourtLevel,
  EacCountry,
  LegalPrecedent,
} from "@/types/legal";
import { KENYA_STATUTES, type KenyanStatuteEntry } from "@/data/kenya-statutes";
import {
  computeForumAndLimitation,
  searchStatutes,
  type ClaimCategory,
  type ForumAndLimitationAdvisory,
} from "@/lib/legal-knowledge";

interface ResearchResponse {
  mode: "gemini-live" | "openai-live" | "grounded-legal-rag";
  searchLatencyMs: number;
  answerMarkdown: string;
  matchedArticles: ConstitutionArticle[];
  matchedStatutes: KenyanStatuteEntry[];
  matchedPrecedents: LegalPrecedent[];
  forumAdvisory: ForumAndLimitationAdvisory | null;
  kenyaLawSearchUrl: string;
  proceduralChecklist: string[];
  disclaimer: string;
}

const COUNTRIES: Array<EacCountry | "All"> = [
  "Kenya",
  "Uganda",
  "Tanzania",
  "Rwanda",
  "Burundi",
  "South Sudan",
  "All",
];

const COURTS: Array<CourtLevel | "All"> = [
  "All",
  "Supreme Court",
  "Court of Appeal",
  "High Court",
  "ELRC",
  "ELC",
  "Magistrates' Court",
  "EACJ",
];

const STATUTE_CATEGORIES = [
  "All",
  "Courts & Jurisdiction",
  "Limitation & Notices",
  "Employment & Labour",
  "Land & Conveyancing",
  "Administrative & Judicial Review",
  "Evidence & Procedure",
  "Succession & Family",
  "Data & Regional Trade",
];

function renderInlineBold(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-bold text-[var(--foreground)]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function FormattedMemo({ markdown }: { markdown: string }) {
  const lines = markdown.split(/\r?\n/);
  return (
    <div className="space-y-3 text-sm leading-relaxed text-[var(--foreground)]">
      {lines.map((raw, idx) => {
        const line = raw.trim();
        if (!line) return <div key={idx} className="h-1" aria-hidden="true" />;
        if (line.startsWith("### ")) {
          return (
            <h3
              key={idx}
              className="mt-3 border-b border-[var(--border)] pb-1 text-base font-extrabold tracking-tight text-[var(--accent)]"
            >
              {line.slice(4)}
            </h3>
          );
        }
        if (line.startsWith("- ")) {
          return (
            <div key={idx} className="flex items-start gap-2.5 pl-1">
              <span
                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--gold)]"
                aria-hidden="true"
              />
              <p>{renderInlineBold(line.slice(2))}</p>
            </div>
          );
        }
        return <p key={idx}>{renderInlineBold(line)}</p>;
      })}
    </div>
  );
}

export default function ResearchPage() {
  const [activeTab, setActiveTab] = useState<"ai" | "constitutions" | "statutes">("ai");

  const [query, setQuery] = useState("");
  const [country, setCountry] = useState<EacCountry | "All">("Kenya");
  const [courtFilter, setCourtFilter] = useState<CourtLevel | "All">("All");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ResearchResponse | null>(null);

  const [constCountry, setConstCountry] = useState<EacCountry | "All">("Kenya");
  const [constQuery, setConstQuery] = useState("Article 47");
  const [constArticles, setConstArticles] = useState<ConstitutionArticle[]>([]);
  const [constLoading, setConstLoading] = useState(false);

  const [statuteQuery, setStatuteQuery] = useState("");
  const [statuteCategory, setStatuteCategory] = useState("All");
  const [claimCategory, setClaimCategory] = useState<ClaimCategory>("civil-contract");
  const [claimAmountKes, setClaimAmountKes] = useState("");
  const [againstGov, setAgainstGov] = useState(false);

  const filteredStatutes = useMemo(
    () =>
      searchStatutes({
        query: statuteQuery,
        category: statuteCategory,
        limit: KENYA_STATUTES.length,
      }),
    [statuteQuery, statuteCategory]
  );

  const routerAdvisory = useMemo(() => {
    const parsedAmount = Number(claimAmountKes.replace(/,/g, ""));
    return computeForumAndLimitation({
      claimCategory,
      amountKes: Number.isFinite(parsedAmount) && parsedAmount > 0 ? parsedAmount : undefined,
      againstGovernment: againstGov,
    });
  }, [claimCategory, claimAmountKes, againstGov]);

  async function executeSearch(customQuery?: string) {
    const activeQuery = (customQuery ?? query).trim();
    if (activeQuery.length < 3) {
      setError("Please enter at least 3 characters or an Article number.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/ai/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: activeQuery, courtFilter, country }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to complete research.");
        return;
      }
      setResult(data as ResearchResponse);
    } catch {
      setError("Network error contacting research endpoint.");
    } finally {
      setLoading(false);
    }
  }

  async function loadConstitutions(q: string, c: EacCountry | "All") {
    setConstLoading(true);
    try {
      const params = new URLSearchParams({
        q,
        country: c,
        limit: "25",
      });
      const res = await fetch(`/api/constitutions?${params.toString()}`);
      const data = (await res.json()) as { articles?: ConstitutionArticle[] };
      setConstArticles(data.articles || []);
    } catch {
      setConstArticles([]);
    } finally {
      setConstLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-6">
      {/* Chambers Legal Opinion Masthead (Distinct Official Legal Brief Aesthetic) */}
      <header className="border-b-4 border-double border-[var(--accent)] bg-[var(--surface)] px-6 py-5 rounded-t-2xl border-x border-t border-[var(--border)] shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--gold)]">
              WakiliAI Chambers • Legal Opinion &amp; Constitutional Bench
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--foreground)]">
              Constitutional Law, Statutes &amp; Legal Solutions
            </h1>
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-bold">
            <span className="rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-1.5 text-[var(--foreground)]">
              1,495 EAC Articles
            </span>
            <span className="rounded-lg border border-[var(--accent)] bg-[var(--accent-soft)] px-3 py-1.5 text-[var(--accent)]">
              {KENYA_STATUTES.length} Core Statutes
            </span>
          </div>
        </div>
      </header>

      {/* Accessible Tabs */}
      <div>
        <div role="tablist" aria-label="Research tools" className="wakili-tablist">
          <button
            type="button"
            role="tab"
            id="tab-ai"
            aria-selected={activeTab === "ai"}
            onClick={() => setActiveTab("ai")}
            className="wakili-tab"
          >
            Legal Opinion &amp; AI Solution
          </button>
          <button
            type="button"
            role="tab"
            id="tab-constitutions"
            aria-selected={activeTab === "constitutions"}
            onClick={() => {
              setActiveTab("constitutions");
              if (constArticles.length === 0) {
                void loadConstitutions(constQuery, constCountry);
              }
            }}
            className="wakili-tab"
          >
            Saved Constitutions (Kenya &amp; EAC)
          </button>
          <button
            type="button"
            role="tab"
            id="tab-statutes"
            aria-selected={activeTab === "statutes"}
            onClick={() => setActiveTab("statutes")}
            className="wakili-tab"
          >
            Statutes, Limits &amp; Court Router ({KENYA_STATUTES.length})
          </button>
        </div>

        {/* Tab 1: Formal Legal Opinion Desk */}
        <div role="tabpanel" aria-labelledby="tab-ai" hidden={activeTab !== "ai"} className="mt-6">
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left Counsel Brief Input */}
            <section className="lg:col-span-4 space-y-5">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void executeSearch();
                }}
                className="rounded-xl border-l-4 border-l-[var(--accent)] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm space-y-4"
                aria-label="Legal research query"
              >
                <div className="border-b border-[var(--border)] pb-2">
                  <h2 className="text-sm font-extrabold uppercase tracking-wider text-[var(--foreground)]">
                    Submit Legal Brief / Issue
                  </h2>
                </div>

                <div className="field">
                  <label htmlFor="research-query">Describe the Legal Matter or Question *</label>
                  <span id="research-query-hint" className="hint">
                    Ask any legal question (criminal bail, land/BPRT lockout, employment, family, debt, judicial review, data privacy, or any Article).
                  </span>
                  <textarea
                    id="research-query"
                    name="query"
                    required
                    minLength={3}
                    aria-describedby="research-query-hint"
                    placeholder="Enter the legal facts, claim value in KES, statute, or Constitutional Article..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.nativeEvent.isComposing) return;
                      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                        e.preventDefault();
                        void executeSearch();
                      }
                    }}
                  />
                  <span className="error-msg">Error: Enter at least 3 characters.</span>
                </div>

                <div className="field">
                  <label htmlFor="research-country">Constitution Scope</label>
                  <select
                    id="research-country"
                    value={country}
                    onChange={(e) => setCountry(e.target.value as EacCountry | "All")}
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c} value={c}>
                        {c === "All" ? "All 6 EAC Constitutions" : `${c} Constitution`}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="research-court">Precedent Court Filter</label>
                  <select
                    id="research-court"
                    value={courtFilter}
                    onChange={(e) => setCourtFilter(e.target.value as CourtLevel | "All")}
                  >
                    {COURTS.map((c) => (
                      <option key={c} value={c}>
                        {c === "All" ? "All Courts" : c}
                      </option>
                    ))}
                  </select>
                </div>

                {error && (
                  <p role="alert" className="text-sm font-semibold text-[var(--danger)]">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex w-full min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-white hover:bg-[var(--accent-strong)] disabled:opacity-60 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Preparing Legal Solution...</span>
                    </>
                  ) : (
                    <>
                      <Search className="h-4 w-4" aria-hidden="true" />
                      <span>Generate Legal Opinion &amp; Solution</span>
                    </>
                  )}
                </button>
              </form>

              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-4 space-y-2.5">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-[var(--foreground)]">
                  Saved Authority Coverage
                </h2>
                <ul className="space-y-1.5 text-xs text-[var(--foreground-muted)]">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                    <span>6 EAC Constitutions verbatim (1,495 sections)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                    <span>15 Kenyan Statutory Modules &amp; Court Limits</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                    <span>9 Verified KESC / Court of Appeal / HC Citations</span>
                  </li>
                </ul>
              </div>
            </section>

            {/* Right Legal Opinion Memorandum */}
            <section className="lg:col-span-8 space-y-5" aria-live="polite">
              {!result ? (
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-8 space-y-4">
                  <div className="flex items-center gap-3 border-b border-[var(--border)] pb-4">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                      <Scale className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--gold)]">
                        Chambers Memorandum Ready
                      </p>
                      <h2 className="text-lg font-bold text-[var(--foreground)]">
                        Enter Any Legal Matter on the Left
                      </h2>
                    </div>
                  </div>
                  <p className="text-sm text-[var(--foreground-muted)]">
                    WakiliAI evaluates your issue against the saved Constitutions, Kenyan statutory
                    thresholds, and controlling jurisprudence—delivering a structured Legal Solution
                    covering forum selection, pre-action notices, limitation timelines, evidence
                    admissibility, and exact reliefs to seek.
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  {result.forumAdvisory && (
                    <div className="rounded-xl border-l-4 border-l-[var(--gold)] border border-[var(--border)] bg-[var(--gold-soft)] p-5 space-y-2">
                      <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[var(--gold)]">
                        <Gavel className="h-4 w-4" aria-hidden="true" />
                        <span>Jurisdiction &amp; Statutory Deadline Alert</span>
                      </div>
                      <p className="text-base font-extrabold text-[var(--foreground)]">
                        {result.forumAdvisory.recommendedForum}
                      </p>
                      <p className="text-xs text-[var(--foreground)]">
                        <strong>Limitation:</strong> {result.forumAdvisory.limitationPeriod}
                      </p>
                      <p className="text-xs text-[var(--foreground-muted)]">
                        {result.forumAdvisory.pecuniaryRule}
                      </p>
                    </div>
                  )}

                  {/* Official Chambers Opinion Block */}
                  <article className="rounded-xl border border-[var(--border)] border-t-4 border-t-[var(--accent)] bg-[var(--surface)] p-6 shadow-sm space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[var(--border)] pb-3">
                      <div>
                        <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--gold)]">
                          RE: LEGAL OPINION &amp; RECOMMENDED SOLUTION
                        </p>
                        <h2 className="text-lg font-extrabold text-[var(--foreground)]">
                          Counsel Analysis &amp; Action Plan
                        </h2>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 py-1 text-xs font-semibold text-[var(--foreground)]">
                          <Zap className="h-3 w-3 text-[var(--gold)]" aria-hidden="true" />
                          <span>{result.searchLatencyMs} ms</span>
                        </span>
                        <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-bold text-[var(--accent)]">
                          {result.mode === "gemini-live"
                            ? "Gemini + Grounded RAG"
                            : result.mode === "openai-live"
                              ? "OpenAI + Grounded RAG"
                              : "Grounded Legal Solution Engine"}
                        </span>
                      </div>
                    </div>

                    <FormattedMemo markdown={result.answerMarkdown} />
                  </article>

                  {/* Verbatim Constitutional Provisions */}
                  {result.matchedArticles.length > 0 && (
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-3">
                      <h2 className="text-base font-extrabold text-[var(--foreground)]">
                        Verbatim Constitutional Provisions Cited
                      </h2>
                      <div className="space-y-3">
                        {result.matchedArticles.map((art) => (
                          <article
                            key={art.id}
                            className="rounded-lg border-l-4 border-l-[var(--accent)] border border-[var(--border)] bg-[var(--surface-muted)] p-4 space-y-1.5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <h3 className="text-sm font-bold text-[var(--foreground)]">
                                {art.article}
                              </h3>
                              <span className="rounded-full bg-[var(--surface)] px-2.5 py-0.5 text-xs font-bold text-[var(--accent)]">
                                {art.constitutionTitle}
                              </span>
                            </div>
                            <p className="text-xs font-semibold text-[var(--foreground-muted)]">
                              {art.chapter}
                              {art.part ? ` • ${art.part}` : ""}
                            </p>
                            <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-[var(--foreground)]">
                              {art.text}
                            </pre>
                          </article>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Applicable Statutes */}
                  {result.matchedStatutes.length > 0 && (
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-3">
                      <h2 className="text-base font-extrabold text-[var(--foreground)]">
                        Applicable Kenyan Statutes &amp; Rules
                      </h2>
                      <div className="grid gap-3 md:grid-cols-2">
                        {result.matchedStatutes.map((st) => (
                          <article
                            key={st.id}
                            className="rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-4 space-y-2"
                          >
                            <h3 className="text-sm font-bold text-[var(--foreground)]">
                              {st.actTitle}
                            </h3>
                            <p className="font-mono text-[11px] font-semibold text-[var(--accent)]">
                              {st.citation}
                            </p>
                            <ul className="space-y-1 text-xs text-[var(--foreground)]">
                              {st.practicalRules.map((rule) => (
                                <li key={rule} className="flex items-start gap-2">
                                  <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                                  <span>{rule}</span>
                                </li>
                              ))}
                            </ul>
                            <a
                              href={st.kenyaLawSearchUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent)] underline"
                            >
                              <span>Verify Act on Kenya Law</span>
                              <ExternalLink className="h-3 w-3" aria-hidden="true" />
                            </a>
                          </article>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Verified Precedents & Next Actions */}
                  {result.matchedPrecedents.length > 0 && (
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-3">
                      <h2 className="text-base font-extrabold text-[var(--foreground)]">
                        Controlling Case Law Cited
                      </h2>
                      <div className="space-y-3">
                        {result.matchedPrecedents.map((p) => (
                          <article
                            key={p.id}
                            className="rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-4 space-y-1.5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <h3 className="text-sm font-bold text-[var(--foreground)]">
                                {p.caseName}
                              </h3>
                              <span className="text-xs font-bold text-[var(--accent)]">
                                {p.court} ({p.year})
                              </span>
                            </div>
                            <p className="font-mono text-xs text-[var(--foreground-muted)]">
                              {p.citation}
                            </p>
                            <p className="text-xs text-[var(--foreground)]">{p.holding}</p>
                            <a
                              href={p.kenyaLawSearchUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent)] underline"
                            >
                              <span>Verify Full Judgment on Kenya Law</span>
                              <ExternalLink className="h-3 w-3" aria-hidden="true" />
                            </a>
                          </article>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <a
                        href={result.kenyaLawSearchUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-2 text-xs font-bold text-[var(--foreground)] no-underline hover:border-[var(--accent)]"
                      >
                        <span>Search Primary Sources on Kenya Law</span>
                        <ExternalLink className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                      </a>
                      <Link
                        href="/drafting"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-bold text-white no-underline hover:bg-[var(--accent-strong)]"
                      >
                        <FileSignature className="h-4 w-4" aria-hidden="true" />
                        <span>Draft Pleading from Opinion</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                    <p className="text-xs text-[var(--foreground-muted)]">{result.disclaimer}</p>
                  </div>
                </div>
              )}
            </section>
          </div>
        </div>

        {/* Tab 2: Saved Constitutions Explorer */}
        <div
          role="tabpanel"
          aria-labelledby="tab-constitutions"
          hidden={activeTab !== "constitutions"}
          className="mt-6 space-y-5"
        >
          <search className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void loadConstitutions(constQuery, constCountry);
              }}
              className="grid gap-4 sm:grid-cols-4 items-end"
              aria-label="Search saved Constitutions"
            >
              <div className="field sm:col-span-2">
                <label htmlFor="const-q">Search Article Number, Topic, or Keyword</label>
                <input
                  id="const-q"
                  type="search"
                  value={constQuery}
                  onChange={(e) => setConstQuery(e.target.value)}
                  placeholder="e.g. Article 47, Bill of Rights, Devolution, Land..."
                />
              </div>
              <div className="field">
                <label htmlFor="const-country">Country Constitution</label>
                <select
                  id="const-country"
                  value={constCountry}
                  onChange={(e) => {
                    const next = e.target.value as EacCountry | "All";
                    setConstCountry(next);
                    void loadConstitutions(constQuery, next);
                  }}
                >
                  {COUNTRIES.map((c) => (
                    <option key={c} value={c}>
                      {c === "All" ? "All 6 EAC Constitutions" : c}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                disabled={constLoading}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-bold text-white cursor-pointer"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                <span>{constLoading ? "Searching..." : "Search Text"}</span>
              </button>
            </form>
          </search>

          <div className="space-y-3">
            {constArticles.map((art) => (
              <article
                key={art.id}
                className="rounded-xl border-l-4 border-l-[var(--accent)] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-[var(--foreground)]">{art.article}</h2>
                  <span className="rounded-full bg-[var(--accent-soft)] px-3 py-0.5 text-xs font-bold text-[var(--accent)]">
                    {art.constitutionTitle}
                  </span>
                </div>
                <p className="text-xs font-semibold text-[var(--foreground-muted)]">
                  {art.chapter}
                  {art.part ? ` • ${art.part}` : ""}
                </p>
                <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-[var(--foreground)]">
                  {art.text}
                </pre>
              </article>
            ))}
          </div>
        </div>

        {/* Tab 3: Statutes, Limits & Court Router */}
        <div
          role="tabpanel"
          aria-labelledby="tab-statutes"
          hidden={activeTab !== "statutes"}
          className="mt-6 space-y-8"
        >
          <section
            aria-labelledby="router-heading"
            className="rounded-xl border-t-4 border-t-[var(--gold)] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm space-y-5"
          >
            <div className="flex items-center gap-2.5">
              <Calculator className="h-5 w-5 text-[var(--gold)]" aria-hidden="true" />
              <div>
                <h2 id="router-heading" className="text-lg font-bold text-[var(--foreground)]">
                  Kenyan Court Jurisdiction &amp; Limitation Calculator
                </h2>
                <p className="text-xs text-[var(--foreground-muted)]">
                  Computes exact filing forum, pecuniary limits, and statutory deadlines across civil, criminal bail, BPRT tenancy, insolvency, employment, family, land, and EACJ matters.
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3 items-end">
              <div className="field">
                <label htmlFor="router-type">Nature of Claim / Matter</label>
                <select
                  id="router-type"
                  value={claimCategory}
                  onChange={(e) => setClaimCategory(e.target.value as ClaimCategory)}
                >
                  <option value="civil-contract">Contract / Unpaid Debt / Invoice</option>
                  <option value="civil-tort">Civil Tort / Negligence / Personal Injury</option>
                  <option value="defamation">Defamation (Libel / Slander)</option>
                  <option value="employment">Employment &amp; Unfair Termination</option>
                  <option value="land">Land, Title &amp; Charge Realization</option>
                  <option value="commercial-tenancy">Commercial Tenancy / BPRT (Cap. 301)</option>
                  <option value="insolvency">Corporate Insolvency / Statutory Demand</option>
                  <option value="criminal-bail">Criminal Arrest, Bail &amp; Bond (Art. 49)</option>
                  <option value="judicial-review">Judicial Review / Administrative Action</option>
                  <option value="family-children">Family, Children &amp; Matrimonial Property</option>
                  <option value="succession">Succession &amp; Probate Administration</option>
                  <option value="eacj">East African Community Treaty (EACJ)</option>
                </select>
              </div>

              <div className="field">
                <label htmlFor="router-amount">Subject Matter Value (KES)</label>
                <input
                  id="router-amount"
                  type="text"
                  inputMode="numeric"
                  value={claimAmountKes}
                  onChange={(e) => setClaimAmountKes(e.target.value)}
                  placeholder="Enter claim value in KES"
                />
              </div>

              <label className="inline-flex min-h-[46px] items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3.5 text-sm font-medium text-[var(--foreground)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={againstGov}
                  onChange={(e) => setAgainstGov(e.target.checked)}
                  className="h-4 w-4 accent-[var(--accent)]"
                />
                <span>Claim against Government / Public Body</span>
              </label>
            </div>

            <div className="rounded-xl border border-[var(--accent)] bg-[var(--accent-soft)] p-5 space-y-3">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)]">
                    Recommended Filing Forum
                  </p>
                  <p className="mt-1 text-base font-extrabold text-[var(--foreground)]">
                    {routerAdvisory.recommendedForum}
                  </p>
                  <p className="mt-1 text-xs text-[var(--foreground)]">
                    {routerAdvisory.pecuniaryRule}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)]">
                    Statutory Limitation Period
                  </p>
                  <p className="mt-1 text-sm font-bold text-[var(--foreground)]">
                    {routerAdvisory.limitationPeriod}
                  </p>
                  <p className="mt-1 text-[11px] font-semibold text-[var(--accent)]">
                    Basis: {routerAdvisory.statutoryBasis}
                  </p>
                </div>
              </div>

              {routerAdvisory.preActionRequirements.length > 0 && (
                <div className="border-t border-[var(--border)] pt-3 space-y-1">
                  <p className="text-xs font-bold text-[var(--foreground)]">
                    Mandatory Pre-Action &amp; Compliance Steps:
                  </p>
                  <ul className="space-y-1 text-xs text-[var(--foreground)]">
                    {routerAdvisory.preActionRequirements.map((req) => (
                      <li key={req} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>

          <section className="space-y-4">
            <search className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
              <form
                onSubmit={(e) => e.preventDefault()}
                className="grid gap-4 sm:grid-cols-3 items-end"
                aria-label="Filter Kenyan statutes"
              >
                <div className="field sm:col-span-2">
                  <label htmlFor="stat-q">Search Kenyan Acts, Sections, or Topics</label>
                  <input
                    id="stat-q"
                    type="search"
                    value={statuteQuery}
                    onChange={(e) => setStatuteQuery(e.target.value)}
                    placeholder="e.g. Cap 301, Insolvency, Bail, 106B, Children Act..."
                  />
                </div>
                <div className="field">
                  <label htmlFor="stat-cat">Practice Category</label>
                  <select
                    id="stat-cat"
                    value={statuteCategory}
                    onChange={(e) => setStatuteCategory(e.target.value)}
                  >
                    {STATUTE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </form>
            </search>

            <div className="grid gap-4 md:grid-cols-2">
              {filteredStatutes.map((st) => (
                <article
                  key={st.id}
                  className="flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm space-y-3"
                >
                  <div className="space-y-2.5">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--gold)]">
                        {st.category}
                      </span>
                      <h3 className="text-base font-bold text-[var(--foreground)]">
                        {st.actTitle}
                      </h3>
                      <p className="text-xs font-mono text-[var(--foreground-muted)]">
                        {st.citation}
                      </p>
                    </div>

                    <p className="text-xs text-[var(--foreground-muted)]">{st.summary}</p>

                    <div className="flex flex-wrap gap-1.5">
                      {st.deadlinesOrThresholds.map((badge) => (
                        <span
                          key={badge}
                          className="rounded-lg border border-[var(--border)] bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--accent)]"
                        >
                          {badge}
                        </span>
                      ))}
                    </div>

                    <ul className="space-y-1 text-xs text-[var(--foreground)] pt-1">
                      {st.practicalRules.map((rule) => (
                        <li key={rule} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                          <span>{rule}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="border-t border-[var(--border)] pt-3">
                    <a
                      href={st.kenyaLawSearchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent)] underline"
                    >
                      <span>Open Full Act on Kenya Law</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
