import { KENYA_PRECEDENTS } from "@/data/kenya-legal-data";
import { type KenyanStatuteEntry } from "@/data/kenya-statutes";
import { searchConstitutions } from "@/lib/constitution-search";
import {
  detectQueryAdvisory,
  searchStatutes,
  type ForumAndLimitationAdvisory,
} from "@/lib/legal-knowledge";
import type {
  ConstitutionArticle,
  CourtLevel,
  EacCountry,
  LegalPrecedent,
} from "@/types/legal";

export interface ResearchRequest {
  query: string;
  courtFilter?: CourtLevel | "All";
  country?: EacCountry | "All";
}

export interface ResearchResult {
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

export interface DraftRequest {
  action: "draft" | "review";
  templateId?: string;
  documentType: string;
  courtStation?: string;
  parties?: string;
  factsOrText: string;
}

export interface DraftResult {
  mode: "gemini-live" | "openai-live" | "kenya-legal-engine";
  title: string;
  documentText: string;
  auditFindings: {
    severity: "high" | "medium" | "ok";
    heading: string;
    detail: string;
  }[];
  filingReminders: string[];
}

async function callGemini(systemPrompt: string, userPrompt: string): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: "user", parts: [{ text: userPrompt }] }],
          generationConfig: { temperature: 0.15, maxOutputTokens: 2048 },
        }),
      }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
  } catch {
    return null;
  }
}

async function callOpenAI(systemPrompt: string, userPrompt: string): Promise<string | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.15,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    return data.choices?.[0]?.message?.content?.trim() || null;
  } catch {
    return null;
  }
}

function matchPrecedents(query: string, courtFilter?: CourtLevel | "All"): LegalPrecedent[] {
  const tokens = query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 2);

  const scored = KENYA_PRECEDENTS.filter((p) =>
    !courtFilter || courtFilter === "All" ? true : p.court === courtFilter
  )
    .map((p) => {
      const haystack =
        `${p.caseName} ${p.topics.join(" ")} ${p.statutes.join(" ")} ${p.holding} ${p.principle}`.toLowerCase();
      let score = 0;
      for (const tok of tokens) {
        if (haystack.includes(tok)) score += 1;
      }
      return { p, score };
    })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, 3).map((s) => s.p);
}

export async function runLegalResearch(req: ResearchRequest): Promise<ResearchResult> {
  const t0 = performance.now();
  const country = req.country ?? "Kenya";
  const matchedArticles = searchConstitutions({
    query: req.query,
    country,
    limit: 5,
  });
  const matchedStatutes = searchStatutes({
    query: req.query,
    limit: 4,
  });
  const matchedPrecedents = matchPrecedents(req.query, req.courtFilter);
  const forumAdvisory = detectQueryAdvisory(req.query);
  const searchLatencyMs = Math.max(1, Math.round(performance.now() - t0));

  const kenyaLawSearchUrl = `https://new.kenyalaw.org/search/?q=${encodeURIComponent(req.query.slice(0, 120))}`;

  const constitutionContext =
    matchedArticles.length > 0
      ? matchedArticles
          .map(
            (a) =>
              `[${a.constitutionTitle} — ${a.chapter}${a.part ? ` / ${a.part}` : ""} — ${a.article}]\n${a.text}`
          )
          .join("\n\n")
      : "No matching constitutional article found in the local index for those exact keywords.";

  const statuteContext =
    matchedStatutes.length > 0
      ? matchedStatutes
          .map(
            (s) =>
              `[${s.actTitle} (${s.citation})]\n${s.practicalRules.join(" ")}`
          )
          .join("\n\n")
      : "No pre-indexed statute matched directly.";

  const precedentContext =
    matchedPrecedents.length > 0
      ? matchedPrecedents
          .map((p) => `- ${p.caseName} (${p.citation}): ${p.holding}`)
          .join("\n")
      : "No pre-indexed landmark precedent matched directly.";

  const forumContext = forumAdvisory
    ? `Forum: ${forumAdvisory.recommendedForum}\nLimitation: ${forumAdvisory.limitationPeriod}\nPre-Action: ${forumAdvisory.preActionRequirements.join(" ")}`
    : "None computed.";

  const systemPrompt = `You are WakiliAI, an authoritative Kenyan & East African legal research assistant.
STRICT ACCURACY RULES:
1. Ground your answer ONLY in the retrieved verbatim Constitutional Articles, verified Kenyan Statutory rules, Forum/Limitation rules, and verified eKLR/KESC citations supplied below.
2. NEVER invent case citations, petition numbers, statutory section numbers, or fees. If something is outside the verified context, advise Counsel to confirm it on Kenya Law (https://new.kenyalaw.org).
3. Structure the response clearly with headings: "### Grounded Constitutional & Statutory Law", "### Jurisdiction, Deadlines & Case Law Analysis", and "### Actionable Next Steps".`;

  const userPrompt = `Country / Constitution Scope: ${country}
Court Filter: ${req.courtFilter ?? "All"}
Legal Question: ${req.query}

VERBATIM CONSTITUTIONAL ARTICLES:
${constitutionContext}

VERIFIED STATUTORY RULES:
${statuteContext}

FORUM & LIMITATION ANALYSIS:
${forumContext}

VERIFIED CASE LAW:
${precedentContext}`;

  const geminiText = await callGemini(systemPrompt, userPrompt);
  if (geminiText) {
    return {
      mode: "gemini-live",
      searchLatencyMs,
      answerMarkdown: geminiText,
      matchedArticles,
      matchedStatutes,
      matchedPrecedents,
      forumAdvisory,
      kenyaLawSearchUrl,
      proceduralChecklist: [
        "Confirm full statutory wording and recent amendments on Kenya Law (new.kenyalaw.org).",
        "Check daily court schedules on the Judiciary Causelist Portal (causelist.court.go.ke).",
        "Verify Advocate Practising Certificate status on LSK Search (online.lsk.or.ke/search-advocate) before filing.",
      ],
      disclaimer:
        "Grounded in saved official Constitutions, verified Kenyan statutory rules, and verified eKLR/KESC precedents.",
    };
  }

  const openaiText = await callOpenAI(systemPrompt, userPrompt);
  if (openaiText) {
    return {
      mode: "openai-live",
      searchLatencyMs,
      answerMarkdown: openaiText,
      matchedArticles,
      matchedStatutes,
      matchedPrecedents,
      forumAdvisory,
      kenyaLawSearchUrl,
      proceduralChecklist: [
        "Confirm full statutory wording and recent amendments on Kenya Law (new.kenyalaw.org).",
        "Check daily court schedules on the Judiciary Causelist Portal (causelist.court.go.ke).",
        "Verify Advocate Practising Certificate status on LSK Search (online.lsk.or.ke/search-advocate) before filing.",
      ],
      disclaimer:
        "Grounded in saved official Constitutions, verified Kenyan statutory rules, and verified eKLR/KESC precedents.",
    };
  }

  // Deterministic grounded RAG synthesis
  const sections: string[] = [];

  if (forumAdvisory) {
    sections.push(
      `### Forum, Pecuniary Jurisdiction & Limitation Advisory\n- **Recommended Court / Forum:** ${forumAdvisory.recommendedForum}\n- **Pecuniary / Jurisdictional Rule:** ${forumAdvisory.pecuniaryRule}\n- **Limitation Period:** ${forumAdvisory.limitationPeriod}${
        forumAdvisory.preActionRequirements.length > 0
          ? `\n- **Pre-Action Requirements:** ${forumAdvisory.preActionRequirements.join(" ")}`
          : ""
      }`
    );
  }

  if (matchedStatutes.length > 0) {
    sections.push(
      `### Applicable Kenyan Statutes & Practical Rules\n${matchedStatutes
        .map(
          (s) =>
            `- **${s.actTitle}** (${s.citation}):\n  ${s.practicalRules.join(" ")}`
        )
        .join("\n\n")}`
    );
  }

  if (matchedArticles.length > 0) {
    sections.push(
      `### Verbatim Constitutional Provisions (${country === "All" ? "EAC Corpus" : country})\n${matchedArticles
        .map(
          (a) =>
            `- **${a.country} — ${a.article}** (${a.chapter}):\n  ${a.text.split("\n").slice(0, 4).join(" ")}`
        )
        .join("\n\n")}`
    );
  }

  if (matchedPrecedents.length > 0) {
    sections.push(
      `### Verified Controlling Case Law\n${matchedPrecedents
        .map((p) => `- **${p.caseName}** (${p.citation}): ${p.holding}`)
        .join("\n\n")}`
    );
  }

  if (sections.length === 0) {
    sections.push(
      `### Direct Search Guidance\n- No exact local entry matched those specific terms. Try including a Kenyan legal topic (e.g., *limitation, unfair termination, land notice, electronic evidence 106B, judicial review, Small Claims Court, succession*) or an Article number (e.g., *Article 47*), or open the direct **Kenya Law** search link below.`
    );
  }

  return {
    mode: "grounded-legal-rag",
    searchLatencyMs,
    answerMarkdown: sections.join("\n\n"),
    matchedArticles,
    matchedStatutes,
    matchedPrecedents,
    forumAdvisory,
    kenyaLawSearchUrl,
    proceduralChecklist: [
      "Review the verbatim Constitutional Articles, Statutes, and Forum Limits below.",
      "Verify full Act text and latest High Court/Appellate decisions on Kenya Law (new.kenyalaw.org).",
      "Prepare paginated PDF/A filings on Judiciary eCitizen CTS (judiciary.ecitizen.go.ke).",
    ],
    disclaimer:
      "Fast Grounded Legal RAG (built-in index). Add GEMINI_API_KEY or OPENAI_API_KEY in .env.local for live natural-language legal drafting & synthesis on top of these verified authorities.",
  };
}

export async function runLegalDraftOrReview(req: DraftRequest): Promise<DraftResult> {
  if (req.action === "review") {
    const systemPrompt = `You are a senior Kenyan Advocate reviewing a legal pleading or contract.
Identify: (1) Missing jurisdictional/governing law headings, (2) Conveyancing, stamp duty, Cap. 23 s. 3(3), Land Control Act, Evidence Act s. 106B, or Data Protection Act compliance checks, and (3) Concrete redline suggestions under Kenyan law. Do NOT invent fake case citations.`;

    const liveText =
      (await callGemini(systemPrompt, req.factsOrText)) ||
      (await callOpenAI(systemPrompt, req.factsOrText));

    const textLower = req.factsOrText.toLowerCase();
    const findings: DraftResult["auditFindings"] = [];

    if (!/republic of kenya|laws of kenya|governing law/i.test(textLower)) {
      findings.push({
        severity: "high",
        heading: "Governing Law / Jurisdictional Heading Missing",
        detail:
          "Specify 'Laws of Kenya' (for agreements) or the exact Court heading ('REPUBLIC OF KENYA / IN THE ... COURT') to avoid jurisdictional ambiguity.",
      });
    } else {
      findings.push({
        severity: "ok",
        heading: "Kenyan Jurisdiction Clause Detected",
        detail: "The draft references Kenyan governing law or court jurisdiction.",
      });
    }

    if (/land|title|plot|acre|sale|lease/i.test(textLower) && !/consent|stamp duty|completion/i.test(textLower)) {
      findings.push({
        severity: "high",
        heading: "Conveyancing Compliance Check (Cap. 23 s. 3(3), Cap. 302, Stamp Duty)",
        detail:
          "Ensure writing, signatures & attestation by a witness (Law of Contract Act s. 3(3)), Land Control Board consent within 6 months if agricultural (Cap. 302 s. 8), root-of-title verification (Dina Management [2023] KESC 30), and stamp duty clauses.",
      });
    }

    if (/screenshot|whatsapp|email|cctv|digital|printout/i.test(textLower) && !/106b/i.test(textLower)) {
      findings.push({
        severity: "high",
        heading: "Electronic Evidence Certificate Required (Evidence Act s. 106B)",
        detail:
          "Digital exhibits (WhatsApp, emails, CCTV, digital photos) require a signed Section 106B(4) certificate or affidavit averments per County Assembly of Kisumu [2015] eKLR.",
      });
    }

    if (/arbitrat|dispute|mediation/i.test(textLower)) {
      findings.push({
        severity: "ok",
        heading: "ADR / Dispute Resolution Clause Present",
        detail:
          "Aligns with Article 159(2)(c) of the Constitution of Kenya, 2010 promoting alternative forms of dispute resolution.",
      });
    } else {
      findings.push({
        severity: "medium",
        heading: "Consider Adding Article 159(2)(c) ADR / Mediation Clause",
        detail:
          "Article 159(2)(c) of the Constitution promotes reconciliation, mediation, and arbitration; consider adding a structured dispute resolution clause.",
      });
    }

    if (/data|personal|id number|kra|phone|email/i.test(textLower) && !/data protection/i.test(textLower)) {
      findings.push({
        severity: "medium",
        heading: "Data Protection Act, 2019 Notice Recommended",
        detail:
          "Where personal data (IDs, KRA PINs, contacts) is processed, include a Data Protection Act, 2019 compliance and ODPC lawful-basis notice.",
      });
    }

    if (!/drawn|advocate|witness|signed|dated/i.test(textLower)) {
      findings.push({
        severity: "medium",
        heading: "Execution Block & Attestation",
        detail:
          "Ensure pleadings carry the Advocate's signature, firm details, and LSK Practising Certificate reference, and deeds include proper witnessing/attestation.",
      });
    }

    const reviewReport =
      liveText ||
      `WAKILIAI — KENYAN LEGAL DOCUMENT REVIEW CHECKLIST
==================================================
Document Category: ${req.documentType}

${findings
  .map(
    (f, idx) =>
      `${idx + 1}. [${f.severity.toUpperCase()}] ${f.heading}\n   ${f.detail}`
  )
  .join("\n\n")}

SUGGESTED CLAUSES FOR COUNSEL REVIEW:
- Governing Law: "This Agreement shall be governed by and construed in accordance with the Laws of Kenya."
- Alternative Dispute Resolution (Const. Art. 159(2)(c)): "Parties shall first attempt good-faith negotiation/mediation before pursuing formal arbitration or litigation."`;

    return {
      mode: liveText ? (process.env.GEMINI_API_KEY ? "gemini-live" : "openai-live") : "kenya-legal-engine",
      title: `Compliance Audit: ${req.documentType}`,
      documentText: reviewReport,
      auditFindings: findings,
      filingReminders: [
        "Verify Advocate's current-year LSK Practising Certificate at online.lsk.or.ke/search-advocate.",
        "Confirm full statutory requirements on new.kenyalaw.org before execution or filing.",
      ],
    };
  }

  const courtStation = req.courtStation?.trim() || "[INSERT COURT & STATION]";
  const parties = req.parties?.trim() || "[CLAIMANT / APPLICANT] vs. [RESPONDENT]";
  const [partyA, partyB] = parties.split(/\s+vs?\.?\s+/i);

  const systemPrompt = `You are WakiliAI, preparing a formal Kenyan legal pleading or agreement skeleton for review by an Advocate of the High Court of Kenya.
Use authentic Kenyan court headings and clearly mark any missing party details, dates, exhibits, or statutory particulars with [VERIFY / INSERT] brackets. Never fabricate factual evidence or fake case numbers.`;

  const userPrompt = `Document Type: ${req.documentType}
Court / Forum: ${courtStation}
Parties: ${parties}
Key Facts & Reliefs: ${req.factsOrText}`;

  const geminiDraft = await callGemini(systemPrompt, userPrompt);
  const openaiDraft = geminiDraft ? null : await callOpenAI(systemPrompt, userPrompt);
  const liveDraft = geminiDraft || openaiDraft;

  const fallbackDraft = buildKenyanDraftTemplate({
    documentType: req.documentType,
    courtStation: courtStation.toUpperCase(),
    partyA: (partyA || "[APPLICANT / CLAIMANT]").trim(),
    partyB: (partyB || "[RESPONDENT]").trim(),
    facts: req.factsOrText.trim(),
  });

  return {
    mode: geminiDraft ? "gemini-live" : openaiDraft ? "openai-live" : "kenya-legal-engine",
    title: req.documentType,
    documentText: liveDraft || fallbackDraft,
    auditFindings: [
      {
        severity: "ok",
        heading: "Kenyan Court Formatting & Placeholders Applied",
        detail: "Includes formal Kenyan heading, numbered paragraphs, prayers, and Counsel endorsement block.",
      },
      {
        severity: "medium",
        heading: "Complete Bracketed Particulars Before Filing",
        detail: "Replace all [INSERT / VERIFY] fields with verified dates, annexures, and Counsel's current LSK Practising Certificate number.",
      },
    ],
    filingReminders: [
      "Verify exact statutory citations on Kenya Law (new.kenyalaw.org).",
      "Prepare OCR-searchable PDF/A bundles for Judiciary CTS (judiciary.ecitizen.go.ke).",
    ],
  };
}

function buildKenyanDraftTemplate(input: {
  documentType: string;
  courtStation: string;
  partyA: string;
  partyB: string;
  facts: string;
}): string {
  const today = new Date().toLocaleDateString("en-KE", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  if (/demand/i.test(input.documentType)) {
    return `WITHOUT PREJUDICE SAVE AS TO COSTS

Date: ${today}

TO:
${input.partyB}
[INSERT PHYSICAL & EMAIL ADDRESS]

RE: FORMAL DEMAND & NOTICE OF INTENTION TO SUE
ON BEHALF OF: ${input.partyA}
------------------------------------------------------------------------

Dear Sir/Madam,

We act for ${input.partyA} ("our Client") on whose instructions we write as follows:

1. PARTICULARS OF CLAIM
   ${input.facts}

2. DEMAND
   TAKE NOTICE that we demand settlement/remedy of the above obligation within FOURTEEN (14) DAYS from the date hereof, failing which we hold instructions to institute recovery proceedings before the appropriate court in ${input.courtStation} without further notice and at your cost.

Yours faithfully,

______________________________
[ADVOCATE NAME & SIGNATURE]
[LAW FIRM NAME]
[LSK PRACTISING CERTIFICATE NO.]`;
  }

  if (/sale|conveyanc|agreement/i.test(input.documentType)) {
    return `REPUBLIC OF KENYA
IN THE MATTER OF THE LAND REGISTRATION ACT, 2012, LAND ACT, 2012 & LAW OF CONTRACT ACT (CAP. 23) s. 3(3)

AGREEMENT FOR SALE OF LAND
(Subject to the Law Society of Kenya Conditions of Sale)

THIS AGREEMENT is made on ${today} BETWEEN:
1. ${input.partyA} ("the Vendor"); AND
2. ${input.partyB} ("the Purchaser").

1. PARTICULARS OF PROPERTY & CONSIDERATION
   ${input.facts}

2. DEPOSIT & COMPLETION
   (a) Deposit terms and stakeholder arrangements: [INSERT EXACT PERCENTAGE & ADVOCATE STAKEHOLDER DETAILS].
   (b) Completion documents: Original Title Deed, duly executed Transfer, Land Control Board consent within 6 months if agricultural (Cap. 302 s. 8), Rates & Rent Clearances, KRA PIN, IDs, and spousal consent where required.
   (c) Root-of-Title Due Diligence: Confirm historical root of title per Dina Management Ltd v County Government of Mombasa [2023] KESC 30 (KLR).

3. GOVERNING LAW & DISPUTE RESOLUTION (CONST. ART. 159(2)(c))
   This Agreement is governed by the Laws of Kenya. Parties shall pursue good-faith mediation prior to litigation.

SIGNED by VENDOR: ________________________   ID/PIN: [INSERT]   WITNESS: ________________________
SIGNED by PURCHASER: _____________________   ID/PIN: [INSERT]   WITNESS: ________________________

DRAWN BY:
[ADVOCATE NAME, FIRM & LSK NUMBER]`;
  }

  return `REPUBLIC OF KENYA
IN THE ${input.courtStation}
CASE / PETITION NO. [INSERT] OF [YEAR]

BETWEEN
${input.partyA.toUpperCase()} ........................................ APPLICANT / PETITIONER
VERSUS
${input.partyB.toUpperCase()} ........................................ RESPONDENT

${input.documentType.toUpperCase()}

TO: THE HONOURABLE COURT

1. THE PARTIES
   (a) The Applicant/Petitioner is ${input.partyA}, of address for service care of the undersigned Advocates.
   (b) The Respondent is ${input.partyB}.

2. MATERIAL FACTS & GROUNDS
   ${input.facts}

3. CONSTITUTIONAL & STATUTORY PROVISIONS RELIED UPON
   (a) [INSERT SPECIFIC CONSTITUTIONAL ARTICLES, e.g., Articles 22, 23, 47, 50 of the Constitution of Kenya, 2010 — per Mumo Matemu v Trusted Society of Human Rights Alliance [2013] eKLR].
   (b) [INSERT SPECIFIC STATUTORY SECTIONS VERIFIED ON KENYA LAW].

4. RELIEFS SOUGHT
   WHEREFORE the Applicant/Petitioner prays for:
   (a) [INSERT SPECIFIC DECLARATION / INJUNCTION / ORDER SOUGHT].
   (b) Costs of these proceedings.

DATED at ${input.courtStation} this ${today}.

______________________________
[ADVOCATE SIGNATURE]

DRAWN & FILED BY:
[ADVOCATE NAME & LAW FIRM]
[LSK PRACTISING CERTIFICATE NO.]
[EMAIL FOR JUDICIARY CTS SERVICE]`;
}
