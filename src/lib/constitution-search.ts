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
  fired: ["employment", "labour", "fair", "hearing", "administrative"],
  sacked: ["employment", "labour", "fair", "hearing"],
  dismissed: ["employment", "labour", "fair", "hearing"],
  land: ["property", "environment", "title", "county", "public"],
  shamba: ["land", "property", "environment"],
  eviction: ["property", "housing", "land", "court"],
  arrested: ["arrested", "detained", "bail", "bond", "fair", "trial"],
  bail: ["arrested", "bond", "fair", "hearing"],
  police: ["police", "security", "arrested", "rights"],
  privacy: ["privacy", "data", "information"],
  whatsapp: ["privacy", "evidence", "expression"],
  county: ["devolution", "county", "governments"],
  tax: ["taxation", "finance", "revenue"],
  election: ["electoral", "iebc", "vote", "political"],
  judge: ["judiciary", "courts", "judicial", "authority"],
  mediation: ["dispute", "resolution", "alternative", "159"],
  succession: ["property", "family", "inherit"],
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
