import { NextResponse } from "next/server";
import {
  getConstitutionCountries,
  searchConstitutions,
} from "@/lib/constitution-search";
import type { EacCountry } from "@/types/legal";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || "";
  const country = (searchParams.get("country") || "Kenya") as EacCountry | "All";
  const limitParam = Number(searchParams.get("limit") || "12");
  const limit = Number.isFinite(limitParam) ? Math.min(Math.max(limitParam, 1), 50) : 12;

  const articles = searchConstitutions({ query: q, country, limit });
  const countries = getConstitutionCountries();

  return NextResponse.json({
    countries,
    totalReturned: articles.length,
    articles,
  });
}
