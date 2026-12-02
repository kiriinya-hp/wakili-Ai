"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileSignature,
  Gavel,
  Loader2,
  Scale,
  Search,
  Sparkles,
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

const SAMPLE_PROMPTS = [
  "Unpaid KES 850,000 commercial invoice — which court and what limitation period applies?",
  "Employee fired without disciplinary hearing under Employment Act s. 41 & 45 — remedies and deadline?",
  "Is a WhatsApp screenshot admissible without a Section 106B Evidence Act certificate?",
  "Challenging a County Government decision under Article 47, Fair Administrative Action Act s. 9, and Cap. 40 notice",
  "Bank issuing statutory notices before auctioning land under Land Act ss. 90 and 96 & Dina Management",
];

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
    <div className="space-y-2.5 text-sm leading-relaxed text-[var(--foreground)]">
      {lines.map((raw, idx) => {
        const line = raw.trim();
        if (!line) return <div key={idx} className="h-1" aria-hidden="true" />;
        if (line.startsWith("### ")) {
          return (
            <h3 key={idx} className="pt-2 text-base font-bold text-[var(--accent)]">
              {line.slice(4)}
            </h3>
          );
        }
        if (line.startsWith("- ")) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-2">
              <span
                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]"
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

  // AI Research state
  const [query, setQuery] = useState(SAMPLE_PROMPTS[0]);
  const [country, setCountry] = useState<EacCountry | "All">("Kenya");
  const [courtFilter, setCourtFilter] = useState<CourtLevel | "All">("All");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ResearchResponse | null>(null);

  // Constitutions Explorer state
  const [constCountry, setConstCountry] = useState<EacCountry | "All">("Kenya");
  const [constQuery, setConstQuery] = useState("Article 47");
  const [constArticles, setConstArticles] = useState<ConstitutionArticle[]>([]);
  const [constLoading, setConstLoading] = useState(false);

  // Statutes & Court Router state
  const [statuteQuery, setStatuteQuery] = useState("");
  const [statuteCategory, setStatuteCategory] = useState("All");
  const [claimCategory, setClaimCategory] = useState<ClaimCategory>("civil-contract");
  const [claimAmountKes, setClaimAmountKes] = useState("850000");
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
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-8">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-bold text-[var(--accent)]">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>1,495 Constitutional Articles • 11 Core Statutes • 9 Verified Precedents</span>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-[var(--foreground)]">
          Fast Legal Research, Statutes &amp; Court Router
        </h1>
        <p className="max-w-3xl text-sm sm:text-base text-[var(--foreground-muted)]">
          Inverted-index retrieval with legal synonym expansion across all 6 EAC Constitutions,
          Kenyan Acts of Parliament, statutory limitation periods, pecuniary court limits, and
          verified eKLR/KESC authorities.
        </p>
      </div>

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
            AI Grounded Research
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

        {/* Tab 1: AI Grounded Research */}
        <div role="tabpanel" aria-labelledby="tab-ai" hidden={activeTab !== "ai"} className="mt-6">
          <div className="grid gap-6 lg:grid-cols-12">
            <section className="lg:col-span-5 space-y-5">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void executeSearch();
                }}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm space-y-4"
                aria-label="Legal research query"
              >
                <div className="field">
                  <label htmlFor="research-query">Legal Question, Claim Amount, or Article *</label>
                  <span id="research-query-hint" className="hint">
                    Supports KES amounts, everyday terms (fired, WhatsApp, shamba, auction), or Article numbers.
                  </span>
                  <textarea
                    id="research-query"
                    name="query"
                    required
                    minLength={3}
                    aria-describedby="research-query-hint"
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

                <div className="grid gap-4 sm:grid-cols-2">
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
                      <span>Querying Knowledge Index...</span>
                    </>
                  ) : (
                    <>
                      <Search className="h-4 w-4" aria-hidden="true" />
                      <span>Run Fast Grounded Research</span>
                    </>
                  )}
                </button>
              </form>

              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3">
                <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--foreground-muted)]">
                  Practice Scenarios to Test
                </h2>
                <div className="space-y-2">
                  {SAMPLE_PROMPTS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setQuery(preset);
                        void executeSearch(preset);
                      }}
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-3 text-left text-xs font-medium text-[var(--foreground)] hover:border-[var(--accent)] cursor-pointer"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            <section className="lg:col-span-7 space-y-5" aria-live="polite">
              {!result ? (
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center space-y-3">
                  <BookOpen className="mx-auto h-10 w-10 text-[var(--accent)]" aria-hidden="true" />
                  <h2 className="text-lg font-bold text-[var(--foreground)]">
                    Fast Constitutional, Statutory &amp; Forum Engine Ready
                  </h2>
                  <p className="mx-auto max-w-md text-sm text-[var(--foreground-muted)]">
                    Click <strong>Run Fast Grounded Research</strong> to get sub-millisecond
                    indexed Constitutional text, applicable Kenyan Statutes, pecuniary Court limits,
                    statutory limitation deadlines, and verified eKLR/KESC case law.
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  {/* Forum & Limitation Advisory Banner if detected */}
                  {result.forumAdvisory && (
                    <div className="rounded-2xl border border-[var(--accent)] bg-[var(--accent-soft)] p-5 space-y-2.5">
                      <div className="flex items-center gap-2 text-sm font-extrabold text-[var(--accent)]">
                        <Gavel className="h-4 w-4" aria-hidden="true" />
                        <span>Smart Forum &amp; Statutory Deadline Advisory</span>
                      </div>
                      <dl className="grid gap-2 text-xs sm:grid-cols-2">
                        <div>
                          <dt className="font-semibold text-[var(--foreground-muted)]">
                            Recommended Forum
                          </dt>
                          <dd className="font-bold text-[var(--foreground)]">
                            {result.forumAdvisory.recommendedForum}
                          </dd>
                        </div>
                        <div>
                          <dt className="font-semibold text-[var(--foreground-muted)]">
                            Limitation Period
                          </dt>
                          <dd className="font-bold text-[var(--foreground)]">
                            {result.forumAdvisory.limitationPeriod}
                          </dd>
                        </div>
                      </dl>
                      <p className="text-xs text-[var(--foreground)]">
                        {result.forumAdvisory.pecuniaryRule}
                      </p>
                    </div>
                  )}

                  {/* Synthesized Memo */}
                  <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
                      <div className="flex items-center gap-2 font-bold text-[var(--foreground)]">
                        <Scale className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
                        <span>Grounded Research Memorandum</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 py-1 text-xs font-semibold text-[var(--foreground)]">
                          <Zap className="h-3 w-3 text-[var(--gold)]" aria-hidden="true" />
                          <span>Index: {result.searchLatencyMs} ms</span>
                        </span>
                        <span className="rounded-full border border-[var(--border)] bg-[var(--accent-soft)] px-3 py-1 text-xs font-bold text-[var(--accent)]">
                          {result.mode === "gemini-live"
                            ? "Gemini + Grounded RAG"
                            : result.mode === "openai-live"
                              ? "OpenAI + Grounded RAG"
                              : "Grounded Legal RAG"}
                        </span>
                      </div>
                    </div>

                    <FormattedMemo markdown={result.answerMarkdown} />
                  </div>

                  {/* Matched Statutes */}
                  {result.matchedStatutes.length > 0 && (
                    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-3">
                      <h2 className="text-base font-bold text-[var(--foreground)]">
                        Applicable Kenyan Statutes &amp; Key Rules
                      </h2>
                      <div className="space-y-3">
                        {result.matchedStatutes.map((st) => (
                          <article
                            key={st.id}
                            className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-4 space-y-2"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <h3 className="text-sm font-bold text-[var(--foreground)]">
                                {st.actTitle}
                              </h3>
                              <span className="rounded-full bg-[var(--surface)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent)]">
                                {st.citation}
                              </span>
                            </div>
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
                              <span>View Act on Kenya Law</span>
                              <ExternalLink className="h-3 w-3" aria-hidden="true" />
                            </a>
                          </article>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Verbatim Constitutional Articles */}
                  {result.matchedArticles.length > 0 && (
                    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-3">
                      <h2 className="text-base font-bold text-[var(--foreground)]">
                        Exact Verbatim Constitutional Provisions
                      </h2>
                      <div className="space-y-3">
                        {result.matchedArticles.map((art) => (
                          <article
                            key={art.id}
                            className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-4 space-y-1.5"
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

                  {/* Verified Precedents */}
                  {result.matchedPrecedents.length > 0 && (
                    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-3">
                      <h2 className="text-base font-bold text-[var(--foreground)]">
                        Verified Controlling Authorities
                      </h2>
                      <div className="space-y-3">
                        {result.matchedPrecedents.map((p) => (
                          <article
                            key={p.id}
                            className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-4 space-y-1.5"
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

                  {/* Direct Kenya Law & Drafting Actions */}
                  <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-3">
                    <h2 className="text-base font-bold text-[var(--foreground)]">
                      Verification Checklist
                    </h2>
                    <ul className="space-y-2">
                      {result.proceduralChecklist.map((step) => (
                        <li
                          key={step}
                          className="flex items-start gap-2.5 text-sm text-[var(--foreground)]"
                        >
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]"
                            aria-hidden="true"
                          />
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
                      <a
                        href={result.kenyaLawSearchUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-2 text-xs font-bold text-[var(--foreground)] no-underline hover:border-[var(--accent)]"
                      >
                        <span>Search This Query on Kenya Law</span>
                        <ExternalLink className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                      </a>
                      <Link
                        href="/drafting"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-bold text-white no-underline hover:bg-[var(--accent-strong)]"
                      >
                        <FileSignature className="h-4 w-4" aria-hidden="true" />
                        <span>Open Drafting Studio</span>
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
          <search className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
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
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm space-y-2"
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
          {/* Interactive Court & Limitation Calculator */}
          <section
            aria-labelledby="router-heading"
            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm space-y-5"
          >
            <div className="flex items-center gap-2.5">
              <Calculator className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
              <div>
                <h2 id="router-heading" className="text-lg font-bold text-[var(--foreground)]">
                  Kenyan Court Jurisdiction &amp; Limitation Calculator
                </h2>
                <p className="text-xs text-[var(--foreground-muted)]">
                  Computes exact filing forum and statutory deadlines under Magistrates&apos; Courts Act s. 7, Small Claims Court Act Cap. 10A, Cap. 22, Cap. 39, Cap. 40, Employment Act s. 90, and EAC Treaty Art. 30(2).
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3 items-end">
              <div className="field">
                <label htmlFor="router-type">Nature of Claim</label>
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
                  <option value="judicial-review">Judicial Review / Administrative Action</option>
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
                  placeholder="e.g. 850000 or 12000000"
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

          {/* Searchable Statutes Reference */}
          <section className="space-y-4">
            <search className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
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
                    placeholder="e.g. 106B, Small Claims, Land Control Board, Cap 22, Succession..."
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
                  className="flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm space-y-3"
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
                          {st.category}
                        </span>
                        <h3 className="text-base font-bold text-[var(--foreground)]">
                          {st.actTitle}
                        </h3>
                        <p className="text-xs font-mono text-[var(--foreground-muted)]">
                          {st.citation}
                        </p>
                      </div>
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
