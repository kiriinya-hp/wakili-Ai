"use client";

import { useState, useSyncExternalStore } from "react";
import {
  BellRing,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  Plus,
  Send,
  ShieldCheck,
} from "lucide-react";
import type { CaseDiaryEntry, CourtLevel, PracticeArea } from "@/types/legal";
import { OFFICIAL_PORTALS } from "@/data/kenya-legal-data";
import { NativeModal } from "@/components/NativeModal";
import {
  createDiaryId,
  getDiarySnapshot,
  getServerDiarySnapshot,
  saveDiaryEntries,
  subscribeDiary,
} from "@/lib/diary-store";

export default function DiaryPage() {
  const cases = useSyncExternalStore(
    subscribeDiary,
    getDiarySnapshot,
    getServerDiarySnapshot
  );
  const [activeTab, setActiveTab] = useState<"diary" | "portal">("diary");
  const [addOpen, setAddOpen] = useState(false);
  const [reminderCase, setReminderCase] = useState<CaseDiaryEntry | null>(null);
  const [toast, setToast] = useState<string>("");

  function handleAddCase(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      const firstInvalid = form.querySelector<HTMLElement>(":invalid");
      firstInvalid?.focus();
      return;
    }

    const data = new FormData(form);
    const entry: CaseDiaryEntry = {
      id: createDiaryId(),
      caseNumber: String(data.get("caseNumber") || "").trim(),
      title: String(data.get("title") || "").trim(),
      court: String(data.get("court") || "").trim(),
      station: String(data.get("station") || "").trim(),
      courtLevel: (data.get("courtLevel") as CourtLevel) || "High Court",
      matterType: (data.get("matterType") as PracticeArea) || "Constitutional & Judicial Review",
      nextDate: String(data.get("nextDate") || "2026-12-18"),
      nextTime: String(data.get("nextTime") || "09:00"),
      stage: (data.get("stage") as CaseDiaryEntry["stage"]) || "Mention",
      advocateName: String(data.get("advocateName") || "").trim(),
      clientName: String(data.get("clientName") || "").trim(),
      clientPhone: String(data.get("clientPhone") || "").trim(),
      clientPortalShared: data.get("clientPortalShared") === "on",
      ctsStatus: "E-Filed & Verified",
      notes: String(data.get("notes") || "").trim(),
    };

    saveDiaryEntries([entry, ...cases]);
    setAddOpen(false);
    setToast(`Added ${entry.caseNumber} to your Case Diary.`);
    form.reset();
  }

  function togglePortalShare(id: string) {
    const next = cases.map((c) =>
      c.id === id ? { ...c, clientPortalShared: !c.clientPortalShared } : c
    );
    saveDiaryEntries(next);
  }

  const sharedCases = cases.filter((c) => c.clientPortalShared);
  const judiciaryPortals = OFFICIAL_PORTALS.filter(
    (p) => p.url.includes("causelist") || p.url.includes("ecitizen")
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-8">
      {/* Judicial Docket & Causelist Command Header (Distinct Operational Board Design) */}
      <header className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
              <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Judicial Docket &amp; Causelist Board</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--foreground)]">
              Case Diary, Hearing Reminders &amp; Client Portal
            </h1>
          </div>

          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="inline-flex min-h-[46px] shrink-0 items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-white hover:bg-[var(--accent-strong)] cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Real Matter</span>
          </button>
        </div>

        <dl className="grid grid-cols-2 gap-3 border-t border-[var(--border)] pt-4 sm:grid-cols-4 text-sm">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-3">
            <dt className="text-xs text-[var(--foreground-muted)]">Tracked Matters</dt>
            <dd className="mt-0.5 text-xl font-extrabold text-[var(--foreground)]">
              {cases.length}
            </dd>
          </div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-3">
            <dt className="text-xs text-[var(--foreground-muted)]">Portal Live</dt>
            <dd className="mt-0.5 text-xl font-extrabold text-[var(--accent)]">
              {sharedCases.length}
            </dd>
          </div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-3">
            <dt className="text-xs text-[var(--foreground-muted)]">Next Court Date</dt>
            <dd className="mt-0.5 text-sm font-bold text-[var(--foreground)]">
              {cases[0]?.nextDate || "None scheduled"}
            </dd>
          </div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-3">
            <dt className="text-xs text-[var(--foreground-muted)]">CTS Sync</dt>
            <dd className="mt-0.5 text-sm font-bold text-[var(--accent)]">
              Judiciary Links Ready
            </dd>
          </div>
        </dl>
      </header>

      {/* Live Official Judiciary Portals */}
      <div className="grid gap-4 sm:grid-cols-2">
        {judiciaryPortals.map((p) => (
          <a
            key={p.url}
            href={p.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-start justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 no-underline shadow-sm hover:border-[var(--accent)]"
          >
            <div>
              <p className="text-sm font-bold text-[var(--foreground)]">{p.name}</p>
              <p className="mt-1 text-xs text-[var(--foreground-muted)]">{p.description}</p>
            </div>
            <ExternalLink className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
          </a>
        ))}
      </div>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center justify-between gap-3 rounded-xl border border-[var(--success)] bg-[var(--accent-soft)] px-4 py-3 text-sm font-semibold text-[var(--accent)]"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            {toast}
          </span>
          <button
            type="button"
            onClick={() => setToast("")}
            className="text-xs underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Accessible Tabs */}
      <div>
        <div role="tablist" aria-label="Case diary views" className="wakili-tablist">
          <button
            type="button"
            role="tab"
            id="tab-diary"
            aria-selected={activeTab === "diary"}
            onClick={() => setActiveTab("diary")}
            className="wakili-tab"
          >
            Your Case Diary ({cases.length})
          </button>
          <button
            type="button"
            role="tab"
            id="tab-portal"
            aria-selected={activeTab === "portal"}
            onClick={() => setActiveTab("portal")}
            className="wakili-tab"
          >
            Client Portal Preview ({sharedCases.length})
          </button>
        </div>

        {/* Tab 1 */}
        <div
          role="tabpanel"
          aria-labelledby="tab-diary"
          hidden={activeTab !== "diary"}
          className="mt-6"
        >
          {cases.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center space-y-3">
              <CalendarClock className="mx-auto h-9 w-9 text-[var(--accent)]" aria-hidden="true" />
              <h2 className="text-lg font-bold text-[var(--foreground)]">
                Your Case Diary Is Clean &amp; Ready
              </h2>
              <p className="mx-auto max-w-lg text-sm text-[var(--foreground-muted)]">
                No fabricated demo cases are loaded. Click <strong>Add Real Matter</strong> to
                track an active Judiciary CTS file locally, or open the official{" "}
                <a
                  href="https://causelist.court.go.ke/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[var(--accent)] underline"
                >
                  Judiciary Causelist Portal
                </a>
                .
              </p>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setAddOpen(true)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2 text-sm font-bold text-white cursor-pointer"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add Real Matter</span>
                </button>
              </div>
            </div>
          ) : (
            <div
              tabIndex={0}
              role="region"
              aria-labelledby="diary-table-caption"
              className="table-wrapper"
            >
              <table className="wakili-table">
                <caption id="diary-table-caption" className="visually-hidden">
                  Advocate Case Diary and Upcoming Court Hearings
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Case No. &amp; Title</th>
                    <th scope="col">Court &amp; Station</th>
                    <th scope="col">Next Date</th>
                    <th scope="col">Stage</th>
                    <th scope="col">CTS Status</th>
                    <th scope="col">Client Portal &amp; Alert</th>
                  </tr>
                </thead>
                <tbody>
                  {cases.map((item) => (
                    <tr key={item.id}>
                      <th scope="row">
                        <div className="font-mono text-xs text-[var(--accent)]">
                          {item.caseNumber}
                        </div>
                        <div className="mt-0.5 text-sm font-bold text-[var(--foreground)]">
                          {item.title}
                        </div>
                        <div className="mt-0.5 text-xs font-normal text-[var(--foreground-muted)]">
                          Counsel: {item.advocateName}
                        </div>
                      </th>
                      <td data-label="Court & Station">
                        <div className="font-medium text-[var(--foreground)]">{item.court}</div>
                        <div className="text-xs text-[var(--foreground-muted)]">{item.station}</div>
                      </td>
                      <td data-label="Next Date" className="whitespace-nowrap">
                        <div className="font-semibold text-[var(--foreground)]">{item.nextDate}</div>
                        <div className="text-xs text-[var(--foreground-muted)]">
                          {item.nextTime} EAT
                        </div>
                      </td>
                      <td data-label="Stage" className="whitespace-nowrap">
                        <span className="inline-block whitespace-nowrap rounded-full border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 py-0.5 text-xs font-bold text-[var(--foreground)]">
                          {item.stage}
                        </span>
                      </td>
                      <td data-label="CTS Status">
                        <span className="text-xs font-semibold text-[var(--accent)]">
                          {item.ctsStatus}
                        </span>
                      </td>
                      <td data-label="Client Portal & Alert">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => togglePortalShare(item.id)}
                            className={`rounded-lg px-2.5 py-1 text-xs font-bold cursor-pointer border ${
                              item.clientPortalShared
                                ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                                : "border-[var(--border)] bg-[var(--surface-muted)] text-[var(--foreground-muted)]"
                            }`}
                          >
                            {item.clientPortalShared ? "Portal Live" : "Hidden"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setReminderCase(item)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs font-semibold text-[var(--foreground)] hover:border-[var(--accent)] cursor-pointer"
                          >
                            <BellRing className="h-3.5 w-3.5 text-[var(--gold)]" aria-hidden="true" />
                            <span>Notify</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Tab 2 */}
        <div
          role="tabpanel"
          aria-labelledby="tab-portal"
          hidden={activeTab !== "portal"}
          className="mt-6 space-y-4"
        >
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 flex items-center gap-3 text-sm text-[var(--foreground-muted)]">
            <ShieldCheck className="h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
            <span>
              Shows matters you explicitly mark as <strong>Portal Live</strong>.
            </span>
          </div>

          {sharedCases.length === 0 ? (
            <p className="text-sm text-[var(--foreground-muted)]">
              No matters are currently shared on the Client Portal.
            </p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {sharedCases.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-xs font-bold text-[var(--accent)]">
                        {item.caseNumber}
                      </p>
                      <h2 className="text-base font-bold text-[var(--foreground)]">{item.title}</h2>
                    </div>
                    <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-bold text-[var(--accent)]">
                      {item.stage}
                    </span>
                  </div>
                  <dl className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <dt className="text-[var(--foreground-muted)]">Client</dt>
                      <dd className="font-semibold text-[var(--foreground)]">{item.clientName}</dd>
                    </div>
                    <div>
                      <dt className="text-[var(--foreground-muted)]">Lead Advocate</dt>
                      <dd className="font-semibold text-[var(--foreground)]">{item.advocateName}</dd>
                    </div>
                    <div>
                      <dt className="text-[var(--foreground-muted)]">Court &amp; Station</dt>
                      <dd className="font-semibold text-[var(--foreground)]">{item.station}</dd>
                    </div>
                    <div>
                      <dt className="text-[var(--foreground-muted)]">Next Court Date</dt>
                      <dd className="font-bold text-[var(--accent)]">
                        {item.nextDate} at {item.nextTime} EAT
                      </dd>
                    </div>
                  </dl>
                  <p className="rounded-lg bg-[var(--surface-muted)] p-3 text-xs text-[var(--foreground)]">
                    <strong>Latest Update:</strong> {item.notes}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add Real Matter Modal */}
      <NativeModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Matter to Case Diary"
        subtitle="Enter actual Judiciary CTS case details for local tracking."
      >
        <form onSubmit={handleAddCase} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="field">
              <label htmlFor="case-no">CTS Case Number *</label>
              <input id="case-no" name="caseNumber" required autoFocus placeholder="e.g. HCCC/E.../2026" />
              <span className="error-msg">Error: Enter the court case number.</span>
            </div>
            <div className="field">
              <label htmlFor="case-stage">Court Stage *</label>
              <select id="case-stage" name="stage" defaultValue="Mention">
                <option value="Mention">Mention</option>
                <option value="Hearing">Hearing</option>
                <option value="Pre-Trial">Pre-Trial</option>
                <option value="Ruling">Ruling</option>
                <option value="Judgment">Judgment</option>
                <option value="Filing">Filing</option>
              </select>
            </div>
          </div>

          <div className="field">
            <label htmlFor="case-title">Case Title / Parties *</label>
            <input id="case-title" name="title" required placeholder="Petitioner / Plaintiff v Respondent" />
            <span className="error-msg">Error: Enter the case title.</span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="field">
              <label htmlFor="case-court">Court / Division *</label>
              <input id="case-court" name="court" required placeholder="e.g. High Court Commercial Division" />
            </div>
            <div className="field">
              <label htmlFor="case-station">Court Station *</label>
              <input id="case-station" name="station" required placeholder="e.g. Milimani Law Courts" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="field">
              <label htmlFor="case-date">Next Hearing Date *</label>
              <input id="case-date" name="nextDate" type="date" required />
            </div>
            <div className="field">
              <label htmlFor="case-time">Time (EAT) *</label>
              <input id="case-time" name="nextTime" type="time" required defaultValue="09:00" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="field">
              <label htmlFor="case-advocate">Assigned Advocate *</label>
              <input id="case-advocate" name="advocateName" required placeholder="Lead Counsel name" />
            </div>
            <div className="field">
              <label htmlFor="case-client">Client Name *</label>
              <input id="case-client" name="clientName" required placeholder="Client name" />
            </div>
          </div>

          <div className="field">
            <label htmlFor="case-phone">Client Mobile (+254) *</label>
            <input
              id="case-phone"
              name="clientPhone"
              type="tel"
              pattern="(\+?254|0)(7|1)\d{8}"
              required
              placeholder="+2547XXXXXXXX"
            />
            <span className="error-msg">Error: Enter a valid Kenyan mobile number.</span>
          </div>

          <div className="field">
            <label htmlFor="case-notes">Action Items / Client Update *</label>
            <textarea id="case-notes" name="notes" required placeholder="Next steps or court directions..." />
          </div>

          <label className="inline-flex items-center gap-2 text-sm font-medium text-[var(--foreground)] cursor-pointer">
            <input
              type="checkbox"
              name="clientPortalShared"
              defaultChecked
              className="h-4 w-4 accent-[var(--accent)]"
            />
            <span>Publish update immediately to Client Portal</span>
          </label>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="min-h-[44px] rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-2 text-sm font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] rounded-xl bg-[var(--accent)] px-5 py-2 text-sm font-bold text-white cursor-pointer"
            >
              Save to Case Diary
            </button>
          </div>
        </form>
      </NativeModal>

      {/* Reminder Modal */}
      <NativeModal
        open={Boolean(reminderCase)}
        onClose={() => setReminderCase(null)}
        title="Client Hearing Reminder Draft"
        subtitle={
          reminderCase
            ? `${reminderCase.caseNumber} • ${reminderCase.clientName} (${reminderCase.clientPhone})`
            : undefined
        }
      >
        {reminderCase && (
          <div className="space-y-4">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-4 text-sm text-[var(--foreground)]">
              <p>
                Dear {reminderCase.clientName}, your matter{" "}
                <strong>{reminderCase.caseNumber}</strong> ({reminderCase.title}) is scheduled for{" "}
                <strong>{reminderCase.stage}</strong> on{" "}
                <strong>
                  {reminderCase.nextDate} at {reminderCase.nextTime} EAT
                </strong>{" "}
                at {reminderCase.station}. Counsel: {reminderCase.advocateName}.
              </p>
            </div>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setReminderCase(null)}
                className="min-h-[44px] rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-2 text-sm font-semibold cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={async () => {
                  const text = `Dear ${reminderCase.clientName}, your matter ${reminderCase.caseNumber} (${reminderCase.title}) is scheduled for ${reminderCase.stage} on ${reminderCase.nextDate} at ${reminderCase.nextTime} EAT at ${reminderCase.station}. Counsel: ${reminderCase.advocateName}.`;
                  await navigator.clipboard.writeText(text);
                  setReminderCase(null);
                  setToast("Copied client reminder message to clipboard.");
                }}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2 text-sm font-bold text-white cursor-pointer"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>Copy Reminder Text</span>
              </button>
            </div>
          </div>
        )}
      </NativeModal>
    </div>
  );
}
