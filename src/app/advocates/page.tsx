"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import {
  BadgeCheck,
  Building2,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  Phone,
  Plus,
  Scale,
  Search,
  ShieldCheck,
} from "lucide-react";
import {
  KENYA_COUNTIES,
  LEGAL_AID_INSTITUTIONS,
  LSK_SENIOR_COUNSEL,
  OFFICIAL_PORTALS,
  PRACTICE_AREAS,
} from "@/data/kenya-legal-data";
import type { CourtLevel, PracticeArea, RegisteredAdvocate } from "@/types/legal";
import { NativeModal } from "@/components/NativeModal";
import {
  createAdvocateId,
  getAdvocatesSnapshot,
  getServerAdvocatesSnapshot,
  saveRegisteredAdvocates,
  subscribeAdvocates,
} from "@/lib/advocate-store";

export default function AdvocatesPage() {
  const [activeTab, setActiveTab] = useState<"sc" | "aid" | "registered">("sc");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | "Active" | "Deceased">("Active");
  const [registerOpen, setRegisterOpen] = useState(false);
  const [toast, setToast] = useState("");

  const registeredAdvocates = useSyncExternalStore(
    subscribeAdvocates,
    getAdvocatesSnapshot,
    getServerAdvocatesSnapshot
  );

  const filteredSeniorCounsel = useMemo(() => {
    const q = query.trim().toLowerCase();
    return LSK_SENIOR_COUNSEL.filter((sc) => {
      const isDeceased = sc.status.toLowerCase() === "deceased";
      if (statusFilter === "Active" && isDeceased) return false;
      if (statusFilter === "Deceased" && !isDeceased) return false;
      if (q) {
        const hay = `${sc.name} ${sc.admissionNumber} ${sc.cohort}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [query, statusFilter]);

  function handleRegisterAdvocate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      const firstInvalid = form.querySelector<HTMLElement>(":invalid");
      firstInvalid?.focus();
      return;
    }

    const data = new FormData(form);
    const entry: RegisteredAdvocate = {
      id: createAdvocateId(),
      name: String(data.get("name") || "").trim(),
      lskNumber: String(data.get("lskNumber") || "").trim().toUpperCase(),
      firm: String(data.get("firm") || "").trim(),
      county: String(data.get("county") || "Nairobi"),
      practiceAreas: [
        (data.get("practiceArea") as PracticeArea) || "Constitutional & Judicial Review",
      ],
      courts: [(data.get("court") as CourtLevel) || "High Court"],
      languages: String(data.get("languages") || "English, Kiswahili")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      contactPhone: String(data.get("contactPhone") || "").trim(),
      contactEmail: String(data.get("contactEmail") || "").trim(),
      proBonoAvailable: data.get("proBonoAvailable") === "on",
      bio: String(data.get("bio") || "").trim(),
      registeredAt: new Date().toISOString().slice(0, 10),
    };

    saveRegisteredAdvocates([entry, ...registeredAdvocates]);
    setRegisterOpen(false);
    setActiveTab("registered");
    setToast(
      `Profile added for ${entry.name} (${entry.lskNumber}). Users can verify active status via LSK Search.`
    );
    form.reset();
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-8">
      {/* Official Statutory Roll Masthead (Distinct Gold & Registry Ledger Aesthetic) */}
      <header className="rounded-2xl border-2 border-[var(--gold)]/40 bg-[var(--surface)] px-6 py-5 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 rounded-full bg-[var(--gold-soft)] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[var(--gold)]">
              <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Official Statutory Roll &amp; Public Legal Aid Registry</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--foreground)]">
              Law Society of Kenya Rolls &amp; Legal Aid
            </h1>
            <p className="max-w-2xl text-xs sm:text-sm text-[var(--foreground-muted)]">
              120 official Senior Counsel admissions from lsk.or.ke, verified statutory &amp; public
              legal aid desks, and direct Practising Certificate verification.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href="https://online.lsk.or.ke/search-advocate"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-2 text-sm font-bold text-[var(--foreground)] no-underline hover:border-[var(--accent)]"
            >
              <ExternalLink className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              <span>Verify Any Advocate on LSK</span>
            </a>
            <button
              type="button"
              onClick={() => setRegisterOpen(true)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-bold text-white hover:bg-[var(--accent-strong)] cursor-pointer"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Register LSK Profile</span>
            </button>
          </div>
        </div>
      </header>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center justify-between gap-3 rounded-xl border border-[var(--success)] bg-[var(--accent-soft)] px-4 py-3 text-sm font-semibold text-[var(--accent)]"
        >
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast("")}
            className="text-xs underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Single-row accessible tabs */}
      <div>
        <div role="tablist" aria-label="Advocate directory sections" className="wakili-tablist">
          <button
            type="button"
            role="tab"
            id="tab-sc"
            aria-selected={activeTab === "sc"}
            onClick={() => setActiveTab("sc")}
            className="wakili-tab"
          >
            Official LSK Senior Counsel Roll ({LSK_SENIOR_COUNSEL.length})
          </button>
          <button
            type="button"
            role="tab"
            id="tab-aid"
            aria-selected={activeTab === "aid"}
            onClick={() => setActiveTab("aid")}
            className="wakili-tab"
          >
            Verified Public Legal Aid ({LEGAL_AID_INSTITUTIONS.length})
          </button>
          <button
            type="button"
            role="tab"
            id="tab-registered"
            aria-selected={activeTab === "registered"}
            onClick={() => setActiveTab("registered")}
            className="wakili-tab"
          >
            Registered Practising Advocates ({registeredAdvocates.length})
          </button>
        </div>

        {/* Panel 1: Official LSK Senior Counsel Roll */}
        <div role="tabpanel" aria-labelledby="tab-sc" hidden={activeTab !== "sc"} className="mt-6 space-y-5">
          <search className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
            <form
              onSubmit={(e) => e.preventDefault()}
              className="grid gap-4 sm:grid-cols-3 items-end"
              aria-label="Search LSK Senior Counsel Roll"
            >
              <div className="field sm:col-span-2">
                <label htmlFor="sc-search">Search Name, P.105 Admission No., or Cohort</label>
                <input
                  id="sc-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="e.g. Muite, P.105/5078/03, 4th Cohort..."
                  autoCorrect="off"
                  spellCheck={false}
                />
              </div>
              <div className="field">
                <label htmlFor="sc-status">Roll Status</label>
                <select
                  id="sc-status"
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as "All" | "Active" | "Deceased")
                  }
                >
                  <option value="Active">Living / Active on Roll</option>
                  <option value="All">All Entries (120)</option>
                  <option value="Deceased">Deceased (Historical)</option>
                </select>
              </div>
            </form>
          </search>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--foreground-muted)]">
            <p role="status" aria-live="polite">
              Showing <strong>{filteredSeniorCounsel.length}</strong> official Senior Counsel
              entries from{" "}
              <a
                href="https://lsk.or.ke/about-us/organisational-structure/senior-counsel/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[var(--accent)] underline"
              >
                lsk.or.ke
              </a>
              .
            </p>
            <p>
              To verify any individual Practising Certificate for 2026, use{" "}
              <a
                href="https://online.lsk.or.ke/search-advocate"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[var(--accent)] underline"
              >
                online.lsk.or.ke/search-advocate
              </a>
              .
            </p>
          </div>

          <div
            tabIndex={0}
            role="region"
            aria-labelledby="sc-table-caption"
            className="table-wrapper"
          >
            <table className="wakili-table">
              <caption id="sc-table-caption" className="visually-hidden">
                Official Law Society of Kenya Senior Counsel Roll
              </caption>
              <thead>
                <tr>
                  <th scope="col">Roll No. &amp; Senior Counsel</th>
                  <th scope="col">LSK Admission No.</th>
                  <th scope="col">Conferment Cohort</th>
                  <th scope="col">Status</th>
                  <th scope="col">Official Verification</th>
                </tr>
              </thead>
              <tbody>
                {filteredSeniorCounsel.map((sc) => (
                  <tr key={sc.id}>
                    <th scope="row">
                      <span className="mr-2 font-mono text-xs text-[var(--foreground-muted)]">
                        #{sc.rollNo}
                      </span>
                      <span className="font-bold text-[var(--foreground)]">{sc.name}, SC</span>
                    </th>
                    <td data-label="LSK Admission No." className="font-mono text-xs whitespace-nowrap">
                      {sc.admissionNumber}
                    </td>
                    <td data-label="Conferment Cohort" className="text-xs">
                      {sc.cohort}
                    </td>
                    <td data-label="Status" className="whitespace-nowrap">
                      {sc.status ? (
                        <span className="rounded-full border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 py-0.5 text-xs font-semibold text-[var(--foreground-muted)]">
                          {sc.status}
                        </span>
                      ) : (
                        <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--accent)]">
                          On Roll
                        </span>
                      )}
                    </td>
                    <td data-label="Official Verification" className="whitespace-nowrap">
                      <a
                        href="https://online.lsk.or.ke/search-advocate"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent)] hover:underline"
                      >
                        <span>Check PC Status</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Panel 2: Verified Public Legal Aid Bodies */}
        <div role="tabpanel" aria-labelledby="tab-aid" hidden={activeTab !== "aid"} className="mt-6 space-y-6">
          <div className="grid gap-5 md:grid-cols-3">
            {LEGAL_AID_INSTITUTIONS.map((inst) => (
              <article
                key={inst.id}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm space-y-4"
              >
                <div className="space-y-3">
                  <span className="inline-block rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-bold text-[var(--accent)]">
                    {inst.category}
                  </span>
                  <h2 className="text-lg font-bold text-[var(--foreground)]">{inst.name}</h2>
                  <p className="text-sm text-[var(--foreground-muted)]">{inst.services}</p>

                  <dl className="space-y-2 text-xs text-[var(--foreground)]">
                    <div className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                      <span>{inst.address}</span>
                    </div>
                    {inst.tollFree && (
                      <div className="flex items-center gap-2 font-bold text-[var(--accent)]">
                        <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Toll-Free: {inst.tollFree}</span>
                      </div>
                    )}
                    <div className="flex items-start gap-2">
                      <Phone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                      <span>{inst.phones.join(" / ")}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                      <a href={`mailto:${inst.email}`} className="underline">
                        {inst.email}
                      </a>
                    </div>
                  </dl>
                </div>

                <a
                  href={inst.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-2 text-xs font-bold text-[var(--foreground)] no-underline hover:border-[var(--accent)]"
                >
                  <Globe className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                  <span>Visit Official Website</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </article>
            ))}
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
              <h2 className="text-lg font-bold text-[var(--foreground)]">
                Official Verification Portals (LSK &amp; Judiciary)
              </h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {OFFICIAL_PORTALS.slice(0, 2).map((p) => (
                <a
                  key={p.url}
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-4 no-underline hover:border-[var(--accent)]"
                >
                  <div>
                    <p className="text-sm font-bold text-[var(--foreground)]">{p.name}</p>
                    <p className="mt-1 text-xs text-[var(--foreground-muted)]">{p.description}</p>
                  </div>
                  <ExternalLink className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Panel 3: Self-Registered Practising Advocates */}
        <div
          role="tabpanel"
          aria-labelledby="tab-registered"
          hidden={activeTab !== "registered"}
          className="mt-6 space-y-5"
        >
          {registeredAdvocates.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center space-y-3">
              <Search className="mx-auto h-9 w-9 text-[var(--accent)]" aria-hidden="true" />
              <h2 className="text-lg font-bold text-[var(--foreground)]">
                No Self-Registered Practising Profiles Yet
              </h2>
              <p className="mx-auto max-w-xl text-sm text-[var(--foreground-muted)]">
                To keep every directory entry 100% genuine, WakiliAI does not pre-populate fictional
                lawyers. Real LSK-admitted Advocates can register their actual P.105 profile here, or
                you can look up any Kenyan Advocate live on{" "}
                <a
                  href="https://online.lsk.or.ke/search-advocate"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[var(--accent)] underline"
                >
                  online.lsk.or.ke/search-advocate
                </a>
                .
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setRegisterOpen(true)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2 text-sm font-bold text-white cursor-pointer"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Register Your Real LSK Profile</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {registeredAdvocates.map((adv) => (
                <article
                  key={adv.id}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-lg font-bold text-[var(--foreground)]">{adv.name}</h2>
                      <p className="text-xs font-semibold text-[var(--foreground-muted)]">
                        {adv.firm} • <span className="font-mono">{adv.lskNumber}</span>
                      </p>
                    </div>
                    <a
                      href="https://online.lsk.or.ke/search-advocate"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-bold text-[var(--accent)] no-underline"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Verify on LSK</span>
                    </a>
                  </div>
                  <p className="text-sm text-[var(--foreground-muted)]">{adv.bio}</p>
                  <dl className="grid gap-2 text-xs sm:grid-cols-2">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                      <span>{adv.county} County</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Scale className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                      <span>{adv.practiceAreas.join(", ")}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                      <span>{adv.contactPhone}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                      <span>{adv.contactEmail}</span>
                    </div>
                  </dl>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Register Real Advocate Profile Modal */}
      <NativeModal
        open={registerOpen}
        onClose={() => setRegisterOpen(false)}
        title="Register Practising Advocate Profile"
        subtitle="Enter your actual Law Society of Kenya (LSK) admission details."
      >
        <form onSubmit={handleRegisterAdvocate} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="field">
              <label htmlFor="reg-name">Advocate Full Name *</label>
              <input id="reg-name" name="name" required autoFocus placeholder="As on Roll of Advocates" />
              <span className="error-msg">Error: Enter full name as registered with LSK.</span>
            </div>
            <div className="field">
              <label htmlFor="reg-lsk">LSK Admission Number *</label>
              <span id="reg-lsk-hint" className="hint">Format: P.105/XXXXX/YY</span>
              <input
                id="reg-lsk"
                name="lskNumber"
                required
                aria-describedby="reg-lsk-hint"
                pattern="P\.?\s*105/\d+/\d{2}"
                placeholder="P.105/12345/20"
              />
              <span className="error-msg">Error: Enter a valid P.105/.../... admission number.</span>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="field">
              <label htmlFor="reg-firm">Law Firm / Chambers *</label>
              <input id="reg-firm" name="firm" required placeholder="Firm or Chambers name" />
            </div>
            <div className="field">
              <label htmlFor="reg-county">Primary County *</label>
              <select id="reg-county" name="county" defaultValue="Nairobi">
                {KENYA_COUNTIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="field">
              <label htmlFor="reg-area">Primary Practice Area *</label>
              <select id="reg-area" name="practiceArea">
                {PRACTICE_AREAS.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="reg-court">Highest Court Appearance *</label>
              <select id="reg-court" name="court" defaultValue="High Court">
                <option value="Supreme Court">Supreme Court</option>
                <option value="Court of Appeal">Court of Appeal</option>
                <option value="High Court">High Court</option>
                <option value="ELRC">ELRC</option>
                <option value="ELC">ELC</option>
                <option value="Magistrates' Court">Magistrates&apos; Court</option>
                <option value="EACJ">EACJ</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="field">
              <label htmlFor="reg-phone">Chambers Telephone *</label>
              <input
                id="reg-phone"
                name="contactPhone"
                type="tel"
                pattern="(\+?254|0)[127]\d{8}"
                required
                placeholder="+2547XXXXXXXX"
              />
              <span className="error-msg">Error: Enter a valid Kenyan phone number.</span>
            </div>
            <div className="field">
              <label htmlFor="reg-email">Chambers Email *</label>
              <input
                id="reg-email"
                name="contactEmail"
                type="email"
                required
                placeholder="advocate@firm.co.ke"
              />
              <span className="error-msg">Error: Enter a valid email address.</span>
            </div>
          </div>

          <div className="field">
            <label htmlFor="reg-bio">Practice Summary *</label>
            <textarea
              id="reg-bio"
              name="bio"
              required
              minLength={15}
              placeholder="Briefly describe your areas of practice and stations covered..."
            />
          </div>

          <label className="inline-flex items-center gap-2 text-sm font-medium text-[var(--foreground)] cursor-pointer">
            <input type="checkbox" name="proBonoAvailable" className="h-4 w-4 accent-[var(--accent)]" />
            <span>Accepting Pro Bono / NLAS referrals</span>
          </label>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setRegisterOpen(false)}
              className="min-h-[44px] rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-2 text-sm font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] rounded-xl bg-[var(--accent)] px-5 py-2 text-sm font-bold text-white cursor-pointer"
            >
              Save Advocate Profile
            </button>
          </div>
        </form>
      </NativeModal>
    </div>
  );
}
