import rawConstitutions from "@/data/eac-constitutions.json";
import type { ConstitutionArticle, EacCountry } from "@/types/legal";

const CORPUS: ConstitutionArticle[] = rawConstitutions as ConstitutionArticle[];

const STOP_WORDS = new Set([
  "the",
  "and",
  "for",
  "that",
  "this",
  "with",
  "from",
  "what",
  "how",
  "does",
  "kenya",
  "constitution",
  "under",
  "article",
  "about",
  "into",
  "are",
  "can",
  "not",
  "any",
  "all",
]);

const LEGAL_SYNONYMS: Record<string, string[]> = {
  fired: ["employment", "labour", "fair", "hearing", "administrative", "41", "47"],
  sacked: ["employment", "labour", "fair", "hearing", "41"],
  dismissed: ["employment", "labour", "fair", "hearing", "41"],
  salary: ["labour", "remuneration", "41", "employment"],
  land: ["property", "environment", "title", "county", "public", "40", "60"],
  shamba: ["land", "property", "environment", "40", "60"],
  eviction: ["property", "housing", "land", "court", "40", "43"],
  rent: ["property", "housing", "40", "43", "consumer"],
  tenant: ["property", "housing", "40", "43", "50"],
  landlord: ["property", "housing", "40", "43", "50"],
  arrested: ["arrested", "detained", "bail", "bond", "fair", "trial", "49", "50"],
  arrest: ["arrested", "detained", "bail", "bond", "49", "50"],
  bail: ["arrested", "bond", "fair", "hearing", "49"],
  bond: ["arrested", "bail", "fair", "hearing", "49"],
  police: ["police", "security", "arrested", "rights", "49", "243", "244"],
  criminal: ["arrested", "accused", "fair", "hearing", "49", "50"],
  murder: ["life", "fair", "hearing", "26", "50"],
  privacy: ["privacy", "data", "information", "31", "35"],
  data: ["privacy", "information", "31", "35"],
  whatsapp: ["privacy", "evidence", "expression", "31", "33", "50"],
  county: ["devolution", "county", "governments", "174", "175"],
  tax: ["taxation", "finance", "revenue", "209", "210"],
  procurement: ["procurement", "public", "finance", "227"],
  tender: ["procurement", "administrative", "fair", "47", "227"],
  election: ["electoral", "iebc", "vote", "political", "38", "81", "88"],
  judge: ["judiciary", "courts", "judicial", "authority", "159", "160"],
  mediation: ["dispute", "resolution", "alternative", "159"],
  succession: ["property", "family", "inherit", "40", "45"],
  divorce: ["family", "marriage", "equality", "45", "27", "53"],
  custody: ["children", "family", "parental", "53", "45"],
  child: ["children", "education", "health", "53", "43"],
  children: ["children", "education", "health", "53"],
  consumer: ["consumer", "goods", "services", "46"],
  contract: ["fair", "hearing", "courts", "property", "46", "50"],
  debt: ["courts", "fair", "hearing", "48", "50"],
  defamation: ["expression", "reputation", "dignity", "28", "33", "34"],
  protest: ["assembly", "demonstration", "picketing", "37"],
  strike: ["labour", "assembly", "union", "41", "37"],
  environment: ["environment", "land", "42", "69", "70"],
  health: ["health", "emergency", "socio", "43"],
  corruption: ["integrity", "leadership", "ethics", "10", "73", "75", "79"],
};

// Build inverted index once at module load for sub-millisecond lookup
const INVERTED_INDEX = new Map<string, Set<number>>();

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
}

function buildIndex() {
  if (INVERTED_INDEX.size > 0) return;
  for (let i = 0; i < CORPUS.length; i++) {
    const entry = CORPUS[i];
    const tokens = tokenize(
      `${entry.article} ${entry.chapter} ${entry.part} ${entry.topics.join(" ")} ${entry.text}`
    );
    for (const tok of tokens) {
      let set = INVERTED_INDEX.get(tok);
      if (!set) {
        set = new Set<number>();
        INVERTED_INDEX.set(tok, set);
      }
      set.add(i);
    }
  }
}

buildIndex();

export function getConstitutionCountries(): Array<{
  country: EacCountry;
  title: string;
  articleCount: number;
}> {
  const map = new Map<EacCountry, { title: string; count: number }>();
  for (const item of CORPUS) {
    const existing = map.get(item.country);
    if (existing) {
      existing.count += 1;
    } else {
      map.set(item.country, { title: item.constitutionTitle, count: 1 });
    }
  }
  return Array.from(map.entries()).map(([country, info]) => ({
    country,
    title: info.title,
    articleCount: info.count,
  }));
}

export function searchConstitutions(params: {
  query: string;
  country?: EacCountry | "All";
  limit?: number;
}): ConstitutionArticle[] {
  const { query, country = "Kenya", limit = 6 } = params;
  const q = query.trim().toLowerCase();

  if (!q) {
    const pool = country === "All" ? CORPUS : CORPUS.filter((a) => a.country === country);
    return pool.slice(0, limit);
  }

  const articleNumMatch = q.match(/\b(?:article|art\.?|section|sec\.?)\s*(\d+[a-z]?)\b/i);
  const explicitNum = articleNumMatch ? articleNumMatch[1].toLowerCase() : null;

  const baseTokens = tokenize(q);
  const expandedTokens = new Set<string>(baseTokens);
  for (const tok of baseTokens) {
    const syns = LEGAL_SYNONYMS[tok];
    if (syns) {
      for (const s of syns) expandedTokens.add(s);
    }
  }

  // Candidate indices via inverted index (falls back to full scan only for explicit numbers)
  const candidateIndices = new Set<number>();
  for (const tok of expandedTokens) {
    const hits = INVERTED_INDEX.get(tok);
    if (hits) {
      for (const idx of hits) candidateIndices.add(idx);
    }
  }
  if (explicitNum) {
    const numHits = INVERTED_INDEX.get(explicitNum);
    if (numHits) {
      for (const idx of numHits) candidateIndices.add(idx);
    }
  }

  const scored: Array<{ entry: ConstitutionArticle; score: number }> = [];

  for (const idx of candidateIndices) {
    const entry = CORPUS[idx];
    if (country !== "All" && entry.country !== country) continue;

    const articleLower = entry.article.toLowerCase();
    const chapterLower = entry.chapter.toLowerCase();
    const partLower = entry.part.toLowerCase();
    const topicsLower = entry.topics.join(" ").toLowerCase();
    const textLower = entry.text.toLowerCase();

    let score = 0;

    if (explicitNum) {
      if (
        articleLower.startsWith(`${explicitNum}.`) ||
        articleLower.includes(`article ${explicitNum}.`) ||
        articleLower.includes(`article ${explicitNum} `) ||
        articleLower === `article ${explicitNum}`
      ) {
        score += 65;
      }
    }

    if (articleLower.includes(q)) score += 24;
    if (textLower.includes(q)) score += 14;

    for (const tok of baseTokens) {
      if (articleLower.includes(tok)) score += 10;
      if (topicsLower.includes(tok)) score += 7;
      if (chapterLower.includes(tok) || partLower.includes(tok)) score += 5;
      if (textLower.includes(tok)) score += 3;
    }

    for (const tok of expandedTokens) {
      if (!baseTokens.includes(tok) && (textLower.includes(tok) || topicsLower.includes(tok))) {
        score += 2;
      }
    }

    if (score > 0) {
      scored.push({ entry, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.entry);
}
