import type { KenyanStatuteEntry } from "@/data/kenya-statutes";
import type { ForumAndLimitationAdvisory } from "@/lib/legal-knowledge";
import type { ConstitutionArticle, EacCountry, LegalPrecedent } from "@/types/legal";

function summarizeConstitutionalClause(text: string): string {
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length > 420 ? `${clean.slice(0, 420)}...` : clean;
}

function buildDomainSolutionSteps(input: {
  query: string;
  matchedStatutes: KenyanStatuteEntry[];
  forumAdvisory: ForumAndLimitationAdvisory | null;
}): {
  directConclusion: string;
  actionSteps: string[];
  reliefsToSeek: string[];
  risksToAvoid: string[];
} {
  const q = input.query.toLowerCase();
  const { forumAdvisory, matchedStatutes } = input;

  // 1. Criminal / Arrest / Bail / Police detention
  if (/\b(bail|bond|arrest|police|remand|custody|criminal|detain|charge)\b/i.test(q)) {
    return {
      directConclusion:
        "Under Article 49(1)(h) of the Constitution of Kenya, 2010 and the Criminal Procedure Code (Cap. 75), an arrested person has an enforceable constitutional right to be released on reasonable bail or bond pending charge or trial unless the prosecution demonstrates compelling reasons, and must be produced in court within 24 hours (Art. 49(1)(f)).",
      actionSteps: [
        "Confirm the exact OB entry, station, and offence booked; demand police cash bail immediately if bailable.",
        "If detained beyond 24 hours (or past the next court day), file an urgent High Court Habeas Corpus / Constitutional enforcement application under Articles 22, 23, and 49.",
        "At plea taking, apply for reasonable cash bail or bond with surety; invoke Article 49(2) to bar remand completely if the offence is punishable by fine only or <= 6 months imprisonment.",
        "Apply for witness statements and charge sheet disclosure under Article 50(2)(j) to prepare the defence.",
      ],
      reliefsToSeek: [
        "Release on reasonable cash bail / personal bond pending trial (Art. 49(1)(h)).",
        "Discharge from unlawful detention if held past 24 hours without court order (Art. 49(1)(f)).",
        "Full prosecution disclosure of statements and exhibits (Art. 50(2)(j)).",
      ],
      risksToAvoid: [
        "Do not plead guilty without reading the charge sheet and understanding mandatory/maximum statutory penalties.",
        "Remember that after Muruatetu [2017] eKLR, mitigation must always be placed on record before sentencing in capital murder convictions under Penal Code s. 204.",
      ],
    };
  }

  // 2. Commercial Tenancy / Landlord Lockout / BPRT
  if (/\b(bprt|controlled tenancy|shop|commercial lease|landlord|tenant|lockout|rent|distress)\b/i.test(q)) {
    return {
      directConclusion:
        "If the commercial lease is unwritten, for <= 5 years, or contains a termination clause within 5 years, it is a 'controlled tenancy' under Cap. 301. A landlord cannot legally lock out a tenant or hike rent unilaterally without serving a statutory Form A notice giving at least 2 months.",
      actionSteps: [
        "Verify whether the lease is a controlled tenancy under Section 2 of Cap. 301 (no written lease, or term <= 5 years, or break clause < 5 years).",
        "If the landlord served Form A, file a Reference at the Business Premises Rent Tribunal (BPRT) before the notice takes effect (within 1 month of receipt) — filing automatically suspends the notice.",
        "If the landlord locked the premises or seized goods illegally, file an urgent Certificate of Urgency application at the BPRT for reopening and prohibitory injunction.",
        "Preserve WhatsApp/SMS/email demands and rent receipts with a Section 106B Evidence Act certificate.",
      ],
      reliefsToSeek: [
        "Mandatory injunction reopening premises and restraining unlawful eviction/distress.",
        "Nullification or variation of defective Form A termination or rent increment notice.",
        "General and special damages for unlawful lockout / loss of business.",
      ],
      risksToAvoid: [
        "Do not ignore a valid 2-month Form A notice; missing the BPRT Reference window lets the notice take effect.",
        "Tenants must continue paying undisputed rent while the BPRT Reference is pending.",
      ],
    };
  }

  // 3. Employment & Labour
  if (/\b(employ|terminat|dismiss|fired|sacked|salary|withhold|wages|elrc|redundan|leave)\b/i.test(q)) {
    return {
      directConclusion:
        "Under Article 41 of the Constitution and Sections 41, 43 & 45 of the Employment Act, 2007 (affirmed in Kenfreight v Benson Nguti [2019] eKLR), an employer cannot lawfully dismiss an employee or withhold earned wages without BOTH a valid substantive reason and a fair disciplinary hearing.",
      actionSteps: [
        "Issue a formal written demand for accrued unpaid salary, notice pay, accrued leave, and severance/compensation (giving 7–14 days).",
        "Compile the employment contract, payslips, show-cause/termination letters, and any emails/WhatsApp messages (prepare a s. 106B Evidence Act certificate for digital records).",
        "Optionally report the dispute to the County Labour Officer under s. 47, or file a Statement of Claim directly in the Employment & Labour Relations Court (ELRC) (or designated Magistrate's Court within pecuniary limits).",
        "File strictly within 3 years of termination (or 12 months from cessation of a continuing injury like ongoing underpayment) under Section 90.",
      ],
      reliefsToSeek: [
        "Declaration that termination was substantively and procedurally unfair.",
        "Up to 12 months' gross salary compensation under Section 49(1)(c) Employment Act.",
        "Unpaid salary, 1 month pay in lieu of notice, accrued leave days, Certificate of Service (s. 51), and costs.",
      ],
      risksToAvoid: [
        "Section 90's 3-year limitation is strictly enforced as a jurisdictional bar—do not delay filing.",
        "Ensure claims above Magistrate limits or seeking constitutional declarations are filed directly in ELRC.",
      ],
    };
  }

  // 4. Land, Title, Auction, Conveyancing
  if (/\b(land|shamba|title|evict|auction|mortgage|charge|lcb|conveyanc|elc|boundary|trespass)\b/i.test(q)) {
    return {
      directConclusion:
        "Kenyan land disputes fall under Article 40, the Environment & Land Court (ELC), Land Act 2012, Land Registration Act 2012, Land Control Act (Cap. 302), and Law of Contract Act (Cap. 23 s. 3(3)). After Dina Management [2023] KESC 30 (KLR), title validity depends on a lawful historical root of title—not merely holding a title deed.",
      actionSteps: [
        "Conduct an official registry search AND trace the full historical root of title (green card, white card, Part Development Plan, allotment letter, and transfer chain).",
        "If challenging a bank auction, verify strict compliance with Land Act s. 90 (3-month default notice) AND s. 96 (40-day notice to sell served on borrower, spouse, and guarantors).",
        "If seeking to restrain trespass, subdivision, or auction, file a Plaint plus Notice of Motion under Order 40 CPR in the ELC (or designated Magistrate within s. 7 pecuniary limits) establishing prima facie case, irreparable harm, and balance of convenience.",
        "For pending land purchases, verify written/attested contract (Cap. 23 s. 3(3)) and file for Land Control Board consent within 6 months if agricultural (Cap. 302 s. 8).",
      ],
      reliefsToSeek: [
        "Temporary & permanent injunction restraining sale, eviction, or interference.",
        "Declaration of title validity/cancellation or specific performance (where Cap. 23 s. 3(3) and LCB consent are met).",
        "Mesne profits / damages for trespass and costs.",
      ],
      risksToAvoid: [
        "Oral or unwitnessed land sale agreements are unenforceable under Cap. 23 s. 3(3).",
        "Agricultural land sales without LCB consent applied for within 6 months are void under Cap. 302 ss. 6 & 22.",
      ],
    };
  }

  // 5. Administrative Law, Judicial Review, County Licenses, Tenders
  if (/\b(judicial review|certiorari|mandamus|prohibition|exhaustion|faaa|administrative|license|tender|procurement|county|kra|kebs)\b/i.test(q)) {
    return {
      directConclusion:
        "Administrative decisions by State organs, Counties, or regulators are governed by Article 47 of the Constitution and the Fair Administrative Action Act, 2015 (FAAA). Before seeking High Court Judicial Review, you must exhaust statutory/internal appeal mechanisms under s. 9(2) unless you formally obtain an exemption under s. 9(4).",
      actionSteps: [
        "Demand written reasons for the administrative decision within 30 days under Section 4(3)(d) / Section 6 of the FAAA.",
        "Check the governing statute for internal tribunals (e.g., PPARB for tenders, Tax Appeals Tribunal for KRA, County appeals committee) and file within that statute's deadline first (s. 9(2) FAAA; Ramogi [2020] eKLR).",
        "If the internal remedy is futile, biased, or ultra vires (Fleur Investments [2018] eKLR), file a formal exemption application under s. 9(4) alongside Judicial Review / Constitutional Petition.",
        "If suing Government / public authorities in tort or seeking damages, serve the 30-day statutory notice on the Attorney General (Cap. 40 s. 13A) and observe the 6-month Order 53 Rule 2 certiorari limit.",
      ],
      reliefsToSeek: [
        "Order of Certiorari quashing the unlawful/unprocedural administrative decision.",
        "Order of Mandamus compelling performance of a statutory duty or license issuance.",
        "Order of Prohibition and Conservatory Orders staying enforcement pending hearing.",
      ],
      risksToAvoid: [
        "Skipping an available statutory tribunal almost always results in dismissal via a s. 9(2) Preliminary Objection.",
        "Certiorari leave under Order 53 Rule 2 is strictly capped at 6 months from the decision date.",
      ],
    };
  }

  // 6. Family, Children, Divorce, Matrimonial Property & Succession
  if (/\b(child|children|custody|maintenance|divorce|marriage|matrimonial|parental|spouse|succession|probate|will|estate|inheritance|grant)\b/i.test(q)) {
    return {
      directConclusion:
        "Child welfare is governed by Article 53 and the Children Act, 2022 (best interests paramount; equal parental responsibility under ss. 30 & 32). Matrimonial property is divided strictly according to monetary and non-monetary contribution under Matrimonial Property Act, 2013 ss. 2, 7 & 9, while deceased estates are administered under Cap. 160.",
      actionSteps: [
        "For child upkeep/custody: file in the Children's Court (or adopt a Parental Responsibility Agreement); assemble school fees, medical, and housing schedules.",
        "For matrimonial property: file an Originating Summons in the Family Division / Magistrate's Court documenting both financial receipts and non-monetary contributions (child care, home management, family business).",
        "For deceased estates: petition for Grant of Probate (if there is a will) or Letters of Administration Intestate (Cap. 160), list all beneficiaries/dependants accurately, and apply for Confirmation of Grant after 6 months (s. 71).",
        "If a dependant was omitted from a will or estate, file an application for reasonable provision under Section 26 of Cap. 160.",
      ],
      reliefsToSeek: [
        "Custody, access, and monthly maintenance orders in the child's best interests.",
        "Declaration of beneficial share in matrimonial property based on monetary & non-monetary contribution.",
        "Grant of Representation and Certificate of Confirmation of Grant (or dependant provision under s. 26).",
      ],
      risksToAvoid: [
        "Distributing estate assets before Confirmation of Grant under Cap. 160 s. 71 amounts to intermeddling (s. 45 Cap. 160).",
        "Do not omit spouses or children from succession petitions—it invites revocation of grant.",
      ],
    };
  }

  // 7. Data Privacy, Digital Evidence & Cyber/IP
  if (/\b(data|privacy|odpc|whatsapp|screenshot|email|cctv|electronic|digital|106b|photo|cyber|defamation|libel)\b/i.test(q)) {
    return {
      directConclusion:
        "Personal privacy is protected by Article 31 and the Data Protection Act, 2019 (enforced by the ODPC). In any Kenyan court proceeding relying on digital records (WhatsApp, emails, CCTV, screenshots), admissibility requires a signed Section 106B(4) Evidence Act certificate per County Assembly of Kisumu [2015] eKLR.",
      actionSteps: [
        "Preserve original digital files (device metadata, URLs, full chat exports) immediately without altering timestamps.",
        "Prepare a Section 106B(4) Certificate of Electronic Evidence (or affidavit containing all 4 statutory conditions under s. 106B(2)) signed by the device controller/IT operator.",
        "For unlawful personal data disclosure or unauthorized image use, lodge a formal complaint with the Office of the Data Protection Commissioner (ODPC) alongside a cease-and-desist demand.",
        "If pursuing defamation (libel/slander), issue a demand for retraction/apology and file strictly within 12 months of publication (Cap. 22 s. 4(2) proviso).",
      ],
      reliefsToSeek: [
        "Cease-and-desist / takedown orders and ODPC administrative penalty or compensation under the Data Protection Act, 2019.",
        "Admission of properly certified electronic exhibits under Section 106B Evidence Act.",
        "General and aggravated damages (within 12-month defamation limitation where applicable).",
      ],
      risksToAvoid: [
        "Filing raw WhatsApp screenshots or printouts without a Section 106B certificate risks expungement (Shorcha v Republic [2024] KEHC 5835).",
        "Defamation suits expire after 12 months—not 3 years.",
      ],
    };
  }

  // 8. Commercial Debt / Contract / Corporate Insolvency / General Civil Solution
  return {
    directConclusion:
      forumAdvisory
        ? `Based on Kenyan civil & constitutional law, this dispute should be pursued before ${forumAdvisory.recommendedForum}, observing the ${forumAdvisory.limitationPeriod}`
        : "Every civil, commercial, or constitutional grievance in Kenya is enforceable under Articles 22, 48 (Access to Justice), and 50 (Fair Hearing) of the Constitution, routed by subject-matter and pecuniary value through the Small Claims Court (<= KES 1M), Magistrates' Courts (<= KES 20M), or High Court (> KES 20M).",
    actionSteps: [
      "Issue a formal written 14-day Statutory Demand setting out the breach, exact principal sum/remedy, and notice of intention to sue (or serve a 21-day Statutory Demand under Insolvency Act s. 384(1)(a) if a company owes >= KES 100,000 undisputed liquidated debt).",
      "Assemble primary documentary proof (signed contracts, invoices, delivery notes, M-Pesa/bank statements) and prepare a Section 106B certificate for any digital/electronic records.",
      `File in the appropriate forum: ${
        forumAdvisory
          ? forumAdvisory.recommendedForum
          : "Small Claims Court (<= KES 1M, 60-day disposal), Magistrates' Court (up to KES 20M by rank), or High Court (> KES 20M)"
      } via Judiciary eCitizen CTS.`,
      "Consider Court-Annexed Mediation or Arbitration under Article 159(2)(c) of the Constitution if a contractual ADR clause exists.",
    ],
    reliefsToSeek: [
      "Principal sum / liquidated damages or specific performance of contractual obligations.",
      "Interest at court/contractual rates from due date until payment in full.",
      "Costs of the suit (or summary judgment under Order 36 CPR where no triable defence exists).",
    ],
    risksToAvoid: [
      ...(matchedStatutes.length > 0
        ? matchedStatutes.slice(0, 2).map((s) => `${s.actTitle}: ${s.deadlinesOrThresholds.join(" • ")}`)
        : [
            "Verify exact limitation under Cap. 22 (6 yrs contract, 3 yrs tort, 12 mos defamation) before filing.",
            "If suing Government or a public body, serve the mandatory 30-day Attorney General notice under Cap. 40 s. 13A.",
          ]),
    ],
  };
}

export function buildGroundedLegalSolutionMarkdown(input: {
  query: string;
  country: EacCountry | "All";
  matchedArticles: ConstitutionArticle[];
  matchedStatutes: KenyanStatuteEntry[];
  matchedPrecedents: LegalPrecedent[];
  forumAdvisory: ForumAndLimitationAdvisory | null;
}): string {
  const solution = buildDomainSolutionSteps({
    query: input.query,
    matchedStatutes: input.matchedStatutes,
    forumAdvisory: input.forumAdvisory,
  });

  const parts: string[] = [];

  parts.push(`### 1. Legal Solution & Direct Counsel Conclusion\n${solution.directConclusion}`);

  if (input.matchedArticles.length > 0) {
    parts.push(
      `### 2. Constitutional Foundation (${
        input.country === "All" ? "Saved EAC Constitutions" : `Saved ${input.country} Constitution`
      })\n${input.matchedArticles
        .slice(0, 3)
        .map(
          (a) =>
            `- **${a.country} — ${a.article}** (*${a.chapter}*):\n  "${summarizeConstitutionalClause(a.text)}"`
        )
        .join("\n\n")}`
    );
  }

  if (input.forumAdvisory || input.matchedStatutes.length > 0) {
    const statuteLines = input.matchedStatutes
      .slice(0, 3)
      .map((s) => `- **${s.actTitle}** (${s.citation}): ${s.practicalRules[0]}`);
    if (input.forumAdvisory) {
      statuteLines.unshift(
        `- **Jurisdiction & Forum:** ${input.forumAdvisory.recommendedForum} — ${input.forumAdvisory.pecuniaryRule}`,
        `- **Limitation Deadline:** ${input.forumAdvisory.limitationPeriod}`
      );
    }
    parts.push(`### 3. Applicable Statutes, Forum & Deadlines\n${statuteLines.join("\n")}`);
  }

  parts.push(
    `### 4. Step-by-Step Practical Action Plan\n${solution.actionSteps
      .map((step, i) => `- **Step ${i + 1}:** ${step}`)
      .join("\n")}`
  );

  parts.push(
    `### 5. Remedies / Reliefs & Procedural Risks\n- **Reliefs to Seek:** ${solution.reliefsToSeek.join(
      " | "
    )}\n- **Traps & Risks to Avoid:** ${solution.risksToAvoid.join(" | ")}`
  );

  if (input.matchedPrecedents.length > 0) {
    parts.push(
      `### 6. Controlling Verified Case Law\n${input.matchedPrecedents
        .map((p) => `- **${p.caseName}** (${p.citation}): ${p.holding}`)
        .join("\n")}`
    );
  }

  return parts.join("\n\n");
}
