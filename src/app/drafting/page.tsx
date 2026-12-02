"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileSignature,
  Loader2,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { DOCUMENT_TEMPLATES } from "@/data/kenya-legal-data";

interface DraftResponse {
  mode: "gemini-live" | "openai-live" | "kenya-legal-engine";
  title: string;
  documentText: string;
  auditFindings: Array<{
    severity: "high" | "medium" | "ok";
    heading: string;
    detail: string;
  }>;
  filingReminders: string[];
}

export default function DraftingPage() {
  const [activeTab, setActiveTab] = useState<"draft" | "review">("draft");

  // Draft tab state
  const [selectedTemplateId, setSelectedTemplateId] = useState(DOCUMENT_TEMPLATES[0].id);
  const [courtStation, setCourtStation] = useState(DOCUMENT_TEMPLATES[0].courtOrForum);
  const [parties, setParties] = useState(DOCUMENT_TEMPLATES[0].defaultParties);
  const [facts, setFacts] = useState(DOCUMENT_TEMPLATES[0].defaultFacts);

  // Review tab state
  const [reviewDocType, setReviewDocType] = useState("Commercial / Sale Agreement");
  const [reviewText, setReviewText] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState<DraftResponse | null>(null);
  const [copied, setCopied] = useState(false);

  function handleTemplateChange(tplId: string) {
    setSelectedTemplateId(tplId);
    const tpl = DOCUMENT_TEMPLATES.find((t) => t.id === tplId);
    if (tpl) {
      setCourtStation(tpl.courtOrForum);
      setParties(tpl.defaultParties);
      setFacts(tpl.defaultFacts);
    }
  }

  async function runAction(action: "draft" | "review") {
    const activeTpl = DOCUMENT_TEMPLATES.find((t) => t.id === selectedTemplateId);
    const payload =
      action === "draft"
        ? {
            action: "draft" as const,
            templateId: selectedTemplateId,
            documentType: activeTpl?.title || "Kenyan Legal Instrument",
            courtStation,
            parties,
            factsOrText: facts,
          }
        : {
            action: "review" as const,
            documentType: reviewDocType,
            factsOrText: reviewText,
          };

    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/ai/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Unable to process document.");
        return;
      }
      setOutput(json as DraftResponse);
    } catch {
      setError("Network error while contacting drafting studio.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy() {
    if (!output) return;
    await navigator.clipboard.writeText(output.documentText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleDownload() {
    if (!output) return;
    const blob = new Blob([output.documentText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${output.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-8">
      {/* Chambers Document Studio Masthead (Distinct Pleading Workbench Design) */}
      <header className="rounded-2xl border border-slate-700 bg-slate-900 px-6 py-5 text-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-amber-300">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Chambers Document Studio • Pleading &amp; Conveyancing Desk</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Draft Court Pleadings &amp; Statutory Compliance Audit
            </h1>
          </div>
          <span className="rounded-lg border border-emerald-400/30 bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-200">
            Judiciary CTS &amp; Cap. 23 / Cap. 302 Checks
          </span>
        </div>
      </header>

      {/* Single-row accessible tabs (modern-web-guidance: tabs) */}
      <div>
        <div role="tablist" aria-label="Drafting workspace modes" className="wakili-tablist">
          <button
            type="button"
            role="tab"
            id="tab-draft"
            aria-selected={activeTab === "draft"}
            onClick={() => setActiveTab("draft")}
            className="wakili-tab"
          >
            Draft Legal Instrument
          </button>
          <button
            type="button"
            role="tab"
            id="tab-review"
            aria-selected={activeTab === "review"}
            onClick={() => setActiveTab("review")}
            className="wakili-tab"
          >
            AI Document Risk Review
          </button>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Left Panel: Forms */}
          <div className="lg:col-span-5">
            <div
              role="tabpanel"
              aria-labelledby="tab-draft"
              hidden={activeTab !== "draft"}
            >
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void runAction("draft");
                }}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm space-y-4"
              >
                <div className="field">
                  <label htmlFor="draft-template">Kenyan Legal Instrument *</label>
                  <select
                    id="draft-template"
                    name="templateId"
                    value={selectedTemplateId}
                    onChange={(e) => handleTemplateChange(e.target.value)}
                  >
                    {DOCUMENT_TEMPLATES.map((tpl) => (
                      <option key={tpl.id} value={tpl.id}>
                        {tpl.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="draft-court">Court / Forum / Station *</label>
                  <input
                    id="draft-court"
                    name="courtStation"
                    type="text"
                    required
                    value={courtStation}
                    onChange={(e) => setCourtStation(e.target.value)}
                  />
                  <span className="error-msg">Error: Enter the target court or forum.</span>
                </div>

                <div className="field">
                  <label htmlFor="draft-parties">Parties (Claimant vs. Respondent) *</label>
                  <input
                    id="draft-parties"
                    name="parties"
                    type="text"
                    required
                    value={parties}
                    onChange={(e) => setParties(e.target.value)}
                  />
                  <span className="error-msg">Error: Enter party names.</span>
                </div>

                <div className="field">
                  <label htmlFor="draft-facts">Material Facts, Dates &amp; Reliefs *</label>
                  <textarea
                    id="draft-facts"
                    name="facts"
                    required
                    minLength={15}
                    value={facts}
                    onChange={(e) => setFacts(e.target.value)}
                  />
                  <span className="error-msg">
                    Error: Provide at least 15 characters of material facts.
                  </span>
                </div>

                {error && activeTab === "draft" && (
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
                      <span>Drafting Instrument...</span>
                    </>
                  ) : (
                    <>
                      <FileSignature className="h-4 w-4" aria-hidden="true" />
                      <span>Generate Kenyan Draft</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            <div
              role="tabpanel"
              aria-labelledby="tab-review"
              hidden={activeTab !== "review"}
            >
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void runAction("review");
                }}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm space-y-4"
              >
                <div className="field">
                  <label htmlFor="review-type">Document Category *</label>
                  <input
                    id="review-type"
                    name="reviewDocType"
                    type="text"
                    required
                    value={reviewDocType}
                    onChange={(e) => setReviewDocType(e.target.value)}
                  />
                </div>

                <div className="field">
                  <label htmlFor="review-text">Paste Draft Contract, Lease or Pleading *</label>
                  <span id="review-text-hint" className="hint">
                    Checks Governing Law, Land Control Board consent, Data Protection Act 2019, and Art. 159 ADR clauses.
                  </span>
                  <textarea
                    id="review-text"
                    name="reviewText"
                    required
                    minLength={15}
                    aria-describedby="review-text-hint"
                    className="min-h-[12rem]"
                    placeholder="Paste your actual draft contract, lease, affidavit, or pleading here for Kenyan statutory compliance review..."
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                  />
                  <span className="error-msg">Error: Paste at least 15 characters to review.</span>
                </div>

                {error && activeTab === "review" && (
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
                      <span>Running Risk Audit...</span>
                    </>
                  ) : (
                    <>
                      <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                      <span>Run Kenyan Compliance Audit</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Right Panel: Generated Document & Audit Findings */}
          <div className="lg:col-span-7 space-y-5" aria-live="polite">
            {!output ? (
              <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-8 text-center space-y-3">
                <FileSignature
                  className="mx-auto h-10 w-10 text-[var(--accent)]"
                  aria-hidden="true"
                />
                <h2 className="text-lg font-bold text-[var(--foreground)]">
                  Ready to Draft or Audit
                </h2>
                <p className="mx-auto max-w-md text-sm text-[var(--foreground-muted)]">
                  Select a Kenyan pleading or conveyancing template on the left and click{" "}
                  <strong>Generate Kenyan Draft</strong>, or switch to{" "}
                  <strong>AI Document Risk Review</strong> to inspect an existing agreement.
                </p>
              </div>
            ) : (
              <>
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-3">
                    <div>
                      <h2 className="text-lg font-bold text-[var(--foreground)]">{output.title}</h2>
                      <p className="text-xs text-[var(--foreground-muted)]">
                        Engine:{" "}
                        {output.mode === "gemini-live"
                          ? "Gemini Live AI"
                          : output.mode === "openai-live"
                            ? "OpenAI Live AI"
                            : "Kenya Legal Engine (Built-in)"}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => void handleCopy()}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-1.5 text-xs font-bold text-[var(--foreground)] cursor-pointer"
                      >
                        {copied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[var(--success)]" aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Copy Text</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={handleDownload}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Download .txt</span>
                      </button>
                    </div>
                  </div>

                  <pre className="max-h-[460px] overflow-auto whitespace-pre-wrap rounded-lg border-l-4 border-l-[var(--danger)] border border-[var(--border)] bg-[var(--surface-muted)] p-5 font-mono text-xs leading-relaxed text-[var(--foreground)]">
                    {output.documentText}
                  </pre>
                </div>

                {/* Compliance Findings */}
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-3">
                  <h3 className="text-base font-bold text-[var(--foreground)]">
                    Statutory &amp; Procedural Findings
                  </h3>
                  <div className="space-y-2.5">
                    {output.auditFindings.map((finding) => (
                      <div
                        key={finding.heading}
                        className="flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-3.5"
                      >
                        {finding.severity === "high" ? (
                          <ShieldAlert
                            className="mt-0.5 h-5 w-5 shrink-0 text-[var(--danger)]"
                            aria-label="High priority risk"
                          />
                        ) : finding.severity === "medium" ? (
                          <AlertTriangle
                            className="mt-0.5 h-5 w-5 shrink-0 text-[var(--gold)]"
                            aria-label="Advisory notice"
                          />
                        ) : (
                          <CheckCircle2
                            className="mt-0.5 h-5 w-5 shrink-0 text-[var(--success)]"
                            aria-label="Compliant"
                          />
                        )}
                        <div>
                          <p className="text-sm font-bold text-[var(--foreground)]">
                            {finding.heading}
                          </p>
                          <p className="text-xs text-[var(--foreground-muted)]">{finding.detail}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
