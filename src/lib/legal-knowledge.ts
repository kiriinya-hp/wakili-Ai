import { KENYA_STATUTES, type KenyanStatuteEntry } from "@/data/kenya-statutes";

export type ClaimCategory =
  | "civil-contract"
  | "civil-tort"
  | "defamation"
  | "employment"
  | "land"
  | "judicial-review"
  | "succession"
  | "eacj";

export interface ForumAndLimitationAdvisory {
  recommendedForum: string;
  pecuniaryRule: string;
  limitationPeriod: string;
  preActionRequirements: string[];
  statutoryBasis: string;
}

export function searchStatutes(params: {
  query: string;
  category?: string;
  limit?: number;
}): KenyanStatuteEntry[] {
  const { query, category = "All", limit = 6 } = params;
  const q = query.trim().toLowerCase();

  const pool =
    category === "All"
      ? KENYA_STATUTES
      : KENYA_STATUTES.filter((s) => s.category === category);

  if (!q) return pool.slice(0, limit);

  const tokens = q.split(/[^a-z0-9]+/).filter((t) => t.length >= 2);
  const scored = pool
    .map((stat) => {
      const hay = `${stat.actTitle} ${stat.citation} ${stat.category} ${stat.keySections.join(" ")} ${stat.summary} ${stat.practicalRules.join(" ")} ${stat.synonyms.join(" ")}`.toLowerCase();
      let score = 0;
      if (stat.actTitle.toLowerCase().includes(q)) score += 20;
      for (const tok of tokens) {
        if (stat.synonyms.some((syn) => syn.includes(tok) || tok.includes(syn))) score += 9;
        if (stat.actTitle.toLowerCase().includes(tok)) score += 8;
        if (stat.keySections.join(" ").toLowerCase().includes(tok)) score += 6;
        if (hay.includes(tok)) score += 3;
      }
      return { stat, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, limit).map((x) => x.stat);
}

export function computeForumAndLimitation(input: {
  claimCategory: ClaimCategory;
  amountKes?: number;
  againstGovernment?: boolean;
}): ForumAndLimitationAdvisory {
  const { claimCategory, amountKes, againstGovernment = false } = input;
  const preActionRequirements: string[] = [];

  if (againstGovernment) {
    preActionRequirements.push(
      "Serve mandatory 30 days' written notice of intention to sue on the Attorney General before filing (Government Proceedings Act, Cap. 40 s. 13A)."
    );
    preActionRequirements.push(
      "Remember decrees against Government are enforced via Certificate of Order under Cap. 40 s. 21 (direct attachment of state property is barred)."
    );
  }

  if (claimCategory === "eacj") {
    return {
      recommendedForum: "East African Court of Justice (EACJ — First Instance Division)",
      pecuniaryRule: "Treaty interpretation / Partner State compliance jurisdiction (EAC Treaty Art. 27 & 30).",
      limitationPeriod: "Strict 2 months (60 days) from the enactment, publication, directive, decision, action, or knowledge thereof (EAC Treaty Art. 30(2)).",
      preActionRequirements: [
        "File within 60 days—EACJ enforces Art. 30(2) strictly and generally declines 'continuing violation' extensions.",
      ],
      statutoryBasis: "Treaty for the Establishment of the East African Community, Arts. 27 & 30(2)",
    };
  }

  if (claimCategory === "employment") {
    return {
      recommendedForum:
        amountKes !== undefined && amountKes <= 20_000_000
          ? "Employment & Labour Relations Court (ELRC) — or gazetted Magistrate's Court within statutory pecuniary rank"
          : "Employment & Labour Relations Court (ELRC)",
      pecuniaryRule: "ELRC holds specialized constitutional & statutory employment jurisdiction under Art. 162(2)(a).",
      limitationPeriod:
        "3 years from act/default complained of, or 12 months from cessation of a continuing injury (Employment Act, 2007 s. 90).",
      preActionRequirements: [
        "Verify whether internal disciplinary/appeal channels or CBA grievance steps apply.",
        "Assess s. 41 procedural fairness (explanation, representation, hearing) and s. 43/45 valid reason.",
        ...preActionRequirements,
      ],
      statutoryBasis: "Employment Act, 2007 (ss. 41, 43, 45, 49, 90); Constitution Art. 162(2)(a)",
    };
  }

  if (claimCategory === "judicial-review") {
    return {
      recommendedForum: "High Court of Kenya (Judicial Review / Constitutional & Human Rights Division)",
      pecuniaryRule: "Supervisory constitutional & administrative jurisdiction (Constitution Arts. 47 & 165).",
      limitationPeriod:
        "Leave for Certiorari must be sought within 6 months of the impugned decision (Order 53 Rule 2 CPR); check specific statutory tribunal timelines.",
      preActionRequirements: [
        "Mandatory exhaustion of internal/statutory appeal remedies first (Fair Administrative Action Act, 2015 s. 9(2)), unless formally exempted for exceptional circumstances under s. 9(4).",
        ...preActionRequirements,
      ],
      statutoryBasis: "Fair Administrative Action Act, 2015 (s. 9); Civil Procedure Rules Order 53 Rule 2; Constitution Art. 47",
    };
  }

  if (claimCategory === "land") {
    return {
      recommendedForum:
        amountKes !== undefined && amountKes <= 20_000_000
          ? "Environment & Land Court (ELC) — or designated Magistrate's Court within s. 7 pecuniary rank"
          : "Environment & Land Court (ELC)",
      pecuniaryRule: "ELC holds specialized title, environment, and land jurisdiction under Constitution Art. 162(2)(b).",
      limitationPeriod:
        "12 years for recovery of land / adverse possession (Limitation of Actions Act Cap. 22 ss. 7, 13, 38).",
      preActionRequirements: [
        "Land contracts must be in writing, signed by all parties, and attested (Law of Contract Act Cap. 23 s. 3(3)).",
        "Agricultural land transactions require Land Control Board consent application within 6 months (Cap. 302 s. 8).",
        "Chargee realization requires Land Act s. 90 (3-month default notice) + s. 96 (40-day notice to sell).",
        ...preActionRequirements,
      ],
      statutoryBasis: "Constitution Art. 162(2)(b); Land Act 2012 (ss. 90, 96); Cap. 22 s. 7; Cap. 23 s. 3(3); Cap. 302 s. 8",
    };
  }

  if (claimCategory === "succession") {
    return {
      recommendedForum:
        amountKes !== undefined && amountKes <= 20_000_000
          ? "High Court (Family Division) or Magistrate's Court within statutory estate value limit"
          : "High Court of Kenya (Family Division)",
      pecuniaryRule: "Estate value determines Magistrate vs. High Court succession filing forum.",
      limitationPeriod:
        "Apply for Confirmation of Grant after 6 months from grant issuance before distributing capital assets (Law of Succession Act Cap. 160 s. 71).",
      preActionRequirements: [
        "Include all dependants and assets accurately; omitted dependants may apply under Cap. 160 s. 26.",
        ...preActionRequirements,
      ],
      statutoryBasis: "Law of Succession Act (Cap. 160, ss. 26 & 71)",
    };
  }

  // Civil Contract, Civil Tort, Defamation — determine pecuniary forum!
  let recommendedForum = "Magistrates' Court / High Court (depending on claim value in KES)";
  let pecuniaryRule =
    "Small Claims Court <= KES 1M; Resident Magistrate <= KES 5M; Senior Resident <= KES 7M; Principal <= KES 10M; Senior Principal <= KES 15M; Chief Magistrate <= KES 20M; High Court > KES 20M.";

  if (amountKes !== undefined && Number.isFinite(amountKes) && amountKes > 0) {
    if (amountKes <= 1_000_000 && claimCategory !== "defamation") {
      recommendedForum = "Small Claims Court (Cap. 10A) — or Resident Magistrate's Court";
      pecuniaryRule = `KES ${amountKes.toLocaleString()} is within the KES 1,000,000 Small Claims Court cap (60-day disposal target under s. 34).`;
    } else if (amountKes <= 5_000_000) {
      recommendedForum = "Resident Magistrate's Court (or higher Magistrate rank)";
      pecuniaryRule = `KES ${amountKes.toLocaleString()} falls within Resident Magistrate limit (up to KES 5,000,000 under Magistrates' Courts Act s. 7).`;
    } else if (amountKes <= 7_000_000) {
      recommendedForum = "Senior Resident Magistrate's Court (or higher)";
      pecuniaryRule = `KES ${amountKes.toLocaleString()} falls within Senior Resident Magistrate limit (up to KES 7,000,000).`;
    } else if (amountKes <= 10_000_000) {
      recommendedForum = "Principal Magistrate's Court (or higher)";
      pecuniaryRule = `KES ${amountKes.toLocaleString()} falls within Principal Magistrate limit (up to KES 10,000,000).`;
    } else if (amountKes <= 15_000_000) {
      recommendedForum = "Senior Principal Magistrate's Court (or Chief Magistrate)";
      pecuniaryRule = `KES ${amountKes.toLocaleString()} falls within Senior Principal Magistrate limit (up to KES 15,000,000).`;
    } else if (amountKes <= 20_000_000) {
      recommendedForum = "Chief Magistrate's Court";
      pecuniaryRule = `KES ${amountKes.toLocaleString()} falls within Chief Magistrate limit (up to KES 20,000,000).`;
    } else {
      recommendedForum = "High Court of Kenya (Civil / Commercial Division)";
      pecuniaryRule = `KES ${amountKes.toLocaleString()} exceeds the KES 20,000,000 Magistrate ceiling and must be filed in the High Court.`;
    }
  }

  let limitationPeriod = "6 years from date of breach (Limitation of Actions Act, Cap. 22 s. 4(1)(a)).";
  if (claimCategory === "defamation") {
    limitationPeriod = "12 months (1 year) from date of publication/utterance (Cap. 22 s. 4(2) proviso).";
  } else if (claimCategory === "civil-tort") {
    limitationPeriod = againstGovernment
      ? "12 months against public authorities/Government (Public Authorities Limitation Act, Cap. 39)."
      : "3 years from accrual of cause of action (Cap. 22 s. 4(2)).";
  }

  if (claimCategory === "civil-contract") {
    preActionRequirements.push(
      "Issue a formal written demand notice; note written acknowledgment or part-payment restarts limitation under Cap. 22 s. 23."
    );
  }

  return {
    recommendedForum,
    pecuniaryRule,
    limitationPeriod,
    preActionRequirements,
    statutoryBasis:
      "Magistrates' Courts Act 2015 s. 7; Small Claims Court Act Cap. 10A ss. 12 & 34; Limitation of Actions Act Cap. 22",
  };
}

export function detectQueryAdvisory(query: string): ForumAndLimitationAdvisory | null {
  const q = query.toLowerCase();

  // Extract KES / KSh monetary amount if mentioned
  let amountKes: number | undefined;
  const millionMatch = q.match(/(?:kes|ksh|shs?\.?)?\s*(\d+(?:\.\d+)?)\s*(?:m|million)\b/i);
  if (millionMatch) {
    amountKes = Math.round(parseFloat(millionMatch[1]) * 1_000_000);
  } else {
    const exactMatch = q.match(/(?:kes|ksh|shs?\.?)\s*([\d,]{4,})/i);
    if (exactMatch) {
      const parsed = Number(exactMatch[1].replace(/,/g, ""));
      if (Number.isFinite(parsed) && parsed > 0) amountKes = parsed;
    }
  }

  const againstGovernment = /\b(government|county|ministry|attorney general|state|public authority|kebs|kra|police)\b/i.test(
    q
  );

  let category: ClaimCategory | null = null;
  if (/\b(eacj|east african court|arusha|eac treaty)\b/i.test(q)) category = "eacj";
  else if (/\b(employ|terminat|dismiss|fired|sacked|salary|elrc|redundan)\b/i.test(q))
    category = "employment";
  else if (/\b(judicial review|certiorari|mandamus|prohibition|exhaustion|faaa|administrative)\b/i.test(q))
    category = "judicial-review";
  else if (/\b(land|shamba|title|evict|auction|mortgage|charge|lcb|conveyanc|elc)\b/i.test(q))
    category = "land";
  else if (/\b(succession|probate|will|estate|inheritance|grant)\b/i.test(q))
    category = "succession";
  else if (/\b(defamation|libel|slander)\b/i.test(q)) category = "defamation";
  else if (/\b(tort|negligence|accident|injury)\b/i.test(q)) category = "civil-tort";
  else if (amountKes !== undefined || /\b(contract|invoice|debt|unpaid|breach|small claims)\b/i.test(q))
    category = "civil-contract";

  if (!category) return null;
  return computeForumAndLimitation({
    claimCategory: category,
    amountKes,
    againstGovernment,
  });
}
